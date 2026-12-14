const touch=require('./touch.cjs');
const desktop='[data-id=R03]';
const m=id=>'.marker[data-id='+id+'] ',row=id=>'article[data-id='+id+'] ';
const state=p=>p.evaluate(()=>JSON.parse(localStorage['field-notes:v1']||'null'));
const times=r=>[r.startMs,r.endMs];
const audio=p=>p.locator('audio').evaluate(el=>({paused:el.paused,time:el.currentTime}));
const prefix=process.argv[2]||'v1';
const filename=s=>'output/'+prefix+'-'+s;
const shot=(p,s)=>p.screenshot({path:filename(s+'.png')});
const focus=p=>p.evaluate(()=>document.activeElement.tagName+'#'+document.activeElement.id+'.'+document.activeElement.className);
async function tab(p,sel,dir='Tab'){
 for(let i=0;i<62;i++){
 if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;
 await p.keyboard.press(dir);
 }
 throw new Error('Tab failed '+sel+' currently '+await focus(p))
}
async function enter(p,sel,dir){await tab(p,sel,dir);await p.keyboard.press('Enter')}
async function type(p,sel,value){
 await tab(p,sel);await p.keyboard.press('Control+a');await p.keyboard.type(value)
}
async function getDownload(p,id,name){
 await tab(p,id);
 const promise=p.waitForEvent('download');
 await p.keyboard.press('Enter');
 await (await promise).saveAs(name);
}
async function open(p,name){
 const promise=p.waitForEvent('filechooser',{timeout:5000});await tab(p,'#open');console.log('Opening',name,await focus(p));await p.keyboard.press('Enter');await (await promise).setFiles(name);
 await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'));
}
require('./harness.cjs')(async(client,base,a,fs)=>{
 const source=JSON.parse(fs.readFileSync('input/session.json'));
 async function run(tag,cb){
  try{await cb();console.log('PASS',tag)}
  catch(e){console.error('FAIL',tag,e);process.exitCode=1}
 }
 await run('upgrade original app',async()=>{
  const prior=JSON.parse(fs.readFileSync('output/previous.json'));
  const p=await client(1440,900,'site/',{origins:[{origin:new URL(base).origin,localStorage:prior.origins[0].localStorage}],cookies:[]});
  const orig=JSON.parse(fs.readFileSync('output/starter-download.json'));
  a.deepEqual(await state(p),orig);
  a.equal(await p.locator('article').count(),6);
  await enter(p,'#undo');
  const v=await state(p);a.equal(v.regions[5].note,'');a.deepEqual(v.regions.slice(0,5),source.regions);
  a.equal(v.history.length,1);console.log('Original undo',v.regions.at(-1),'focus',await focus(p));
  await p.reload();await p.waitForSelector('article');await enter(p,'#redo');
  a.deepEqual((await state(p)).regions,orig.regions);
  await p.close();
 });
 await run('keyboard/draft/validation/handoff',async()=>{
  const p=await client();
  await open(p,'input/session.json');
  await enter(p,row('R03')+'.record');
  a.equal((await state(p)).workspace.selectedId,'R03');
  await enter(p,row('R03')+'.edit');
  await type(p,'#note','Third note, "East"');await p.keyboard.press('Enter');await p.keyboard.type('Zoë');
  const note=await p.locator('#note').inputValue();console.log('draft',note);
  await p.keyboard.press('Escape');await p.waitForTimeout(70);
  a.equal((await state(p)).workspace.drafts[0].fields.note,note);
  console.log('Escape next focus',await focus(p));
  await enter(p,row('R02')+'.record');
  await type(p,'#find','north');a.equal(await p.locator('article:visible').count(),1);
  await p.reload();await p.waitForSelector('article:visible');a.equal(await p.locator('article.selected').getAttribute('data-id'),'R02');
  await tab(p,'#find');await p.keyboard.press('Control+a');await p.keyboard.type('bell');
  a.equal(await p.locator('article:visible').count(),2);
  await enter(p,m('R03')+'.body-handle');
  await p.keyboard.press('Shift+ArrowRight');
  await p.keyboard.press('Shift+Tab');console.log('keyboard start focus',await focus(p));
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Tab');await p.keyboard.press('Tab');console.log('keyboard end focus',await focus(p));
  await p.keyboard.press('ArrowRight');
  const corrected=(await state(p)).regions[2];console.log('Keyboard changes',corrected);
  a.deepEqual(times(corrected),[9301,10601]);
  await enter(p,row('R03')+'.edit');
  a.equal(await p.locator('#note').inputValue(),note);a.equal(await p.locator('#start').inputValue(),'9301');
  await type(p,'#start','10601');await enter(p,'[type=submit]');
  a.equal(await p.locator('#editor').isVisible(),true);
  a.deepEqual((await state(p)).regions[2],corrected);
  console.log('Invalid range',await p.locator('#error').innerText());await shot(p,'bad-range');
  await type(p,'#start','9123');await type(p,'#end','10456');
  await enter(p,'[type=submit]');console.log('Save focus',await focus(p));
  const saved=await state(p);
  a.deepEqual(saved.regions[2],{...source.regions[2],startMs:9123,endMs:10456,note});
  a.deepEqual(saved.regions.filter(r=>r.id!=='R03'),source.regions.filter(r=>r.id!=='R03'));
  await p.reload();await p.waitForSelector('article:visible');
  await enter(p,'#undo');a.deepEqual((await state(p)).regions[2],corrected);
  await enter(p,'#redo');a.deepEqual((await state(p)).regions,saved.regions);
  await enter(p,row('R02')+'.edit');await type(p,'#label','Northern bell');await p.keyboard.press('Escape');
  await enter(p,row('R03')+'.record');
  a.equal(await p.locator('article:visible').count(),2);
  await shot(p,'filtered');
  await getDownload(p,'#csv',filename('all.csv'));
  await getDownload(p,'#save',filename('all.json'));
  const out=JSON.parse(fs.readFileSync(filename('all.json')));
  a.deepEqual(out,await state(p));a.equal(out.regions.length,5);a.deepEqual(out.recording,source.recording);
  console.log('Filtered export',out.workspace,out.history.length);
  const fresh=await client();a.equal(await state(fresh),null);
  await open(fresh,filename('all.json'));a.deepEqual(await state(fresh),out);
  await shot(fresh,'fresh-import');
  await enter(fresh,'#undo');a.deepEqual((await state(fresh)).regions[2],corrected);
  await enter(fresh,row('R02')+'.edit');
  a.equal(await fresh.locator('#label').inputValue(),'Northern bell');
  await enter(fresh,'[type=submit]');a.equal((await state(fresh)).regions[1].label,'Northern bell');
  a.equal((await state(fresh)).workspace.redo.length,0);
  await getDownload(fresh,'#save',filename('return.json'));
  const again=await client();await open(again,filename('return.json'));
  a.deepEqual(await state(again),await state(fresh));
  await enter(again,'#undo');a.deepEqual((await state(again)).regions[1],source.regions[1]);
  await p.close();await fresh.close();await again.close();
 });
 await run('playback preview/full, add, delete',async()=>{
  const p=await client();
  await enter(p,row('R03')+'.seek');a.equal((await audio(p)).time,9.2);
  await enter(p,'#preview');await p.waitForTimeout(180);
  let s=await audio(p);console.log('Preview playing',s);a.ok(!s.paused&&s.time>9.2&&s.time<10.5);
  await p.waitForFunction(()=>document.querySelector('audio').paused);
  s=await audio(p);console.log('Stopped',s);a.equal(s.time,10.5);
  await enter(p,'#play');await p.waitForTimeout(200);s=await audio(p);console.log('Ordinary playback',s);
  a.ok(s.time>10.5&&!s.paused);await p.keyboard.press('Enter');a.ok((await audio(p)).paused);
  await enter(p,'#add');await p.keyboard.type('Overlap');await type(p,'#start','9300');await type(p,'#end','10200');await enter(p,'[type=submit]');
  a.equal((await state(p)).regions.at(-1).label,'Overlap');await enter(p,row('R06')+'.delete');a.deepEqual((await state(p)).regions,source.regions);
  await p.keyboard.press('Control+z');a.equal((await state(p)).regions.at(-1).id,'R06');
  await p.keyboard.press('Control+Shift+z');a.deepEqual((await state(p)).regions,source.regions);
  await p.close();
 });
 await run('desktop drag',async()=>{
  const p=await client();
  await p.locator(row('R03')+'.record').click();
  for(const [part,dx] of [['move',56],['start',-28],['end',84]]){
   const b=await p.locator(m('R03')+'[data-part='+part+']').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:8});await p.mouse.up();
   console.log('desktop',part,times((await state(p)).regions[2]));
  }
  a.deepEqual(times((await state(p)).regions[2]),[9700,13000]);a.equal((await state(p)).history.length,3);
  await p.close();
 });
 for(const [width,height] of [[390,640],[320,480]])await run('touch '+width,async()=>{
  const p=await client(width,height);
  const target=m('R03');
  await p.locator(target+'.body-handle').tap();
  const size=await p.locator('#waveform').boundingBox();
  console.log('track',size);let expected=[9200,10500];
  for(const [part,dx,dy] of [['move',49,13],['start',-32,12],['end',35,-8]]){
    const sel=target+'[data-part='+part+']',box=await p.locator(sel).boundingBox();
    a.ok(box.y>=0&&box.y+box.height<=height);
    await touch(p,sel,dx,dy);
    const v=await state(p),r=v.regions[2],amount=Math.round(dx*20000/size.width);
    expected=[expected[0]+(part==='end'?0:amount),expected[1]+(part==='start'?0:amount)];
    console.log(width,part,'expected',expected,'actual',times(r),'events',v.history.length);
    a.ok(Math.abs(r.startMs-expected[0])<=1&&Math.abs(r.endMs-expected[1])<=1);
    if(part==='move')a.equal(r.endMs-r.startMs,1300);
    a.deepEqual(v.regions.filter(r=>r.id!=='R03'),source.regions.filter(r=>r.id!=='R03'));
    await shot(p,width+'-'+part);
  }
  const v=await state(p);a.equal(v.history.length,3);
  await touch(p,target+'.body-handle',-38,-22,true);a.deepEqual((await state(p)).regions,v.regions);
  await p.reload();await p.waitForSelector('article');
  await p.locator('#undo').tap();a.deepEqual((await state(p)).regions[2],v.history.at(-1).before);
  await p.locator('#details').tap();await p.locator('#start').tap();
  await shot(p,width+'-edit');
  await p.locator('#close').tap();
  await p.locator('#add').tap();await p.locator('#cancel').tap();
  await p.close();
 });
})
