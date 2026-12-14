import {lab,data,assert} from './lab.mjs';
const run=process.argv[2];
const get=async p=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:/under/test/')));
await lab(async fresh=>{
 for(const [w,h] of [[320,480],[390,640],[1440,900]]){
 const {page:p,context}=await fresh(w,h);
 const shot=async name=>p.screenshot({path:'output/'+run+'-'+w+'-'+name+'.png'});
 try{
  const go=w<800?()=>p.locator('#go').tap():()=>p.keyboard.press('g');
  const rect=await p.locator('#go').boundingBox();
  const hasScroll=[];
  for(const [i,c] of data.cues.entries()){
    const next=data.cues[i+1],st=await get(p);
    assert.equal(st.nextCueId,c.id);
    assert.deepEqual(st.calledCueIds,data.cues.slice(0,i).map(c=>c.id));
    const actual=await p.evaluate(()=>{
      const by=id=>document.getElementById(id),txt=id=>by(id).textContent,desk=by('readout');
      return {call:txt('call-name'),trigger:txt('trigger'),action:txt('action'),note:txt('note'),
        next:by('after').hidden?null:[txt('after-name'),txt('after-trigger'),txt('after-action')],scroll:desk.scrollHeight-desk.clientHeight,overflow:desk.scrollWidth-desk.clientWidth};
    });
    if(actual.scroll>1)hasScroll.push([c.id,actual.scroll]);
    assert.equal(actual.call,c.department+' '+c.number);
    for(const k of ['trigger','action','note'])assert.equal(actual[k],c[k]);
    assert.deepEqual(actual.next,next?[next.department+' '+next.number,next.trigger,next.action]:null);
    assert.equal(actual.overflow,0);assert.deepEqual(await p.locator('#go').boundingBox(),rect);
    if(w===320 && i===4)await shot('fly');
    await go();
  }
  const completed=await get(p);
  assert.equal(completed.nextCueId,null);assert.equal(completed.calledCueIds.length,24);
  console.log(w,'All 24 cues, full notes, trigger, action, following cue, order, fixed GO geometry, final state pass. Vertical scroll by ID and pixels:',JSON.stringify(hasScroll));
  await p.reload();await p.locator('#return-sheet').waitFor();await p.keyboard.press('g');
  assert.deepEqual(await get(p),completed);
  if(w<800)await p.locator('#desk .undo').tap();
  else await p.keyboard.press('Control+z');
  assert.equal((await get(p)).nextCueId,'C-024');
  console.log(w,'End survives reload, cannot call past end, Undo available.');
 }catch(err){await shot('rehearse-error');throw err}
 finally{await context.close()}
 }
});
