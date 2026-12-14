import {lab,read,write,assert,data} from './lab.mjs';
const run=process.argv[2];
const get=async p=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:/under/test/')));
const row=(id,act)=>'.actions [data-id="C-'+String(id).padStart(3,'0')+'"][data-action="'+act+'"]';
await lab(async fresh=>{
 for(const [w,h] of [[320,480],[390,640]]){
 const {page:p,context}=await fresh(w,h);
 const tap=async selector=>p.locator(selector).tap();
 const shot=async name=>p.screenshot({path:'output/'+run+'-'+w+'-'+name+'.png'});
 const edge=async(selector,side)=>{
    const rect=await p.locator(selector).boundingBox();
    assert(rect.y+rect.height<=h&&rect.x+rect.width<=w);
    await p.touchscreen.tap(rect.x+(side==='left'?4:rect.width-4),rect.y+rect.height*.55);
 };
 try{
   await edge('#go','left');assert.equal((await get(p)).nextCueId,'C-002');
   await edge('#go','right');assert.equal((await get(p)).nextCueId,'C-003');
   await tap('#desk .undo');assert.equal((await get(p)).nextCueId,'C-002');
   await tap('#desk .redo');assert.equal((await get(p)).nextCueId,'C-003');
   console.log(w,'GO edges, undo and redo passed');
   await tap('#switch');await tap('#search');await p.keyboard.type('12.5');
   assert.equal(await p.locator('.sheet-row').count(),2);
   await tap(row(18,'next'));assert.equal((await get(p)).nextCueId,'C-018');
   await tap('#edit-current');
   const field=async (name,value)=>{
    await tap('#editor [name='+name+']');await p.keyboard.press('Control+a');
    for(const [i,line] of value.split('\n').entries()){
      if(i)await p.keyboard.press('Enter');
      await p.keyboard.type(line)
    }
   };
   const updated={trigger:'Green light',action:'Warm to 85%',note:'Rig, "go"\n待全暗再降下。'};
   for(const [k,v] of Object.entries(updated))await field(k,v);
   await edge('#editor .primary','right');
   let after=await get(p);
   assert.deepEqual(after.cues[17],{...data.cues[17],...updated});
   assert.equal(after.nextCueId,'C-018');
   assert.deepEqual(after.calledCueIds,['C-001','C-002']);
   await shot('corrected');
   await tap('#desk .undo');assert.deepEqual((await get(p)).cues,data.cues);
   await tap('#desk .redo');assert.deepEqual((await get(p)).cues,after.cues);
   await tap('#switch');await tap(row(18,'move'));await tap('#earlier');
   await shot('moving');await tap('#mover .primary');
   let moved=await get(p);
   assert.equal(moved.nextCueId,'C-018');
   assert.equal(moved.cues[16].id,'C-018');
   assert.equal(moved.cues[17].id,'C-017');
   assert.equal(await p.locator('#search').inputValue(),'12.5');
   await tap('#switch');await tap('#go');assert.equal((await get(p)).nextCueId,'C-017');
   await p.reload();await p.locator('#call-name').getByText('SND 12',{exact:true}).waitFor();
   await tap('#desk .undo');assert.equal((await get(p)).nextCueId,'C-018');
   assert.deepEqual((await get(p)).cues,moved.cues);
   console.log(w,'Touch filtered select, edit all 3 fields, edge Save, undo/redo, move standby keeping ID, GO in actual order, reload and Undo passed');
   await tap('#files');await shot('files');
   const wait=p.waitForEvent('download');await tap('#transfer [data-action="download"]');
   assert.deepEqual(JSON.parse(read(await (await wait).path())),await get(p));
   await tap('#switch');await tap('#search');await p.keyboard.type('needleXYZ');await tap('[data-action=clear]');
   assert.equal(await p.locator('.sheet-row').count(),24);
   console.log(w,'Touch JSON match, empty search recovery passed');
 }catch(err){await shot('touch-error');throw err}
 finally{await context.close()}
 }
});
