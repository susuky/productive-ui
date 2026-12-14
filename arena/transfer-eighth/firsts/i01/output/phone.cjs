const assert=require('node:assert/strict');
const run=require('./runtime.cjs');
run(async({create,url,blocked,errors,sizes,seed,here})=>{
 for(const size of sizes.slice(1)){
   const [w,h]=size;
   let p=await create(w,h);
   const l=sel=>p.locator(sel),tap=sel=>l(sel).tap();
   const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+new URL('.',location.href).pathname)));
   const shot=async name=>{await p.waitForTimeout(170);await p.screenshot({path:here('touch-'+w+'-'+name+'.png')})};
   await tap('#go');
   await tap('#undo');
   assert.deepEqual(await state(),seed);
   await tap('#switch');
   await tap('#query');
   await p.keyboard.type('12');
   await l('#dept').selectOption('SND');
   await shot('filter');
   await tap('[data-choose="C-019"]');
   assert.equal((await state()).nextCueId,'C-019');
   await shot('decimal');
   await tap('#liveCue .edit');
   await tap('#trigger');
   await l('#trigger').fill('Guest gets up');
   await l('#action').fill('Stop the sound');
   await tap('#note');
   await l('#note').fill('g, "stop"\n慢慢收音。 après');
   await l('#position').selectOption('17');
   await shot('edit');
   await tap('button[type=submit]');
   const correction=await state();
   assert.equal(correction.nextCueId,'C-019');
   assert.equal(correction.cues[17].id,'C-019');
   assert.equal(correction.cues[17].note,'g, "stop"\n慢慢收音。 après');
   assert.deepEqual(correction.calledCueIds,[]);
   await shot('corrected');
   await tap('#go');
   assert.equal((await state()).nextCueId,'C-018');
   await tap('#switch');
   assert.equal(await l('#dept').inputValue(),'SND');
   assert.equal(await l('#query').inputValue(),'12');
   await tap('#sheetUndo');
   assert.deepEqual(await state(),correction);
   await tap('#switch');
   await tap('#go');
   const handoff=await state();
   await tap('#filesButton');
   const d=p.waitForEvent('download');
   await tap('dialog [data-file=json]');
   const file=await d;
   await file.saveAs(here('phone-'+w+'.json'));
   await p.reload();
   await l('#liveCue h2').waitFor();
   assert.deepEqual(await state(),handoff);
   await tap('#undo');
   assert.deepEqual(await state(),correction);
   await tap('#filesButton');
   const up=p.waitForEvent('filechooser');
   await tap('dialog [data-file=open]');
   await (await up).setFiles(here('phone-'+w+'.json'));
   await l('#liveCue .id').filter({hasText:'C-018'}).waitFor();
   assert.deepEqual(await state(),handoff);
   await tap('#undo');
   await tap('#undo');
   await tap('#undo');
   assert.deepEqual(await state(),seed);
   console.log('Passed',w,'tap GO/Undo, filter + search, set next, edit/move SND 12.5, filtered GO, sheet Undo, file download, reload, file reopen, undo call, undo edit/move, undo jump');
   let positions=[],horizontal=[],issues=[];
   for(const cue of seed.cues){
     assert.equal((await state()).nextCueId,cue.id);
     const metrics=await p.evaluate(()=>{
       const el=id=>document.getElementById(id), rect=s=>document.querySelector(s)?.getBoundingClientRect();
       const overflow=Array.from(document.querySelectorAll('#caller,#caller *')).filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.className);
       return {x:rect('#go').x,y:rect('#go').y,bottom:rect('#go').bottom,
         visibleNote:rect('.note').bottom<=rect('#liveCue').bottom+2,
         following:rect('.previewText')?.bottom??0,overflow}
     });
     positions.push(Math.round(metrics.y));
     if(metrics.overflow.length) horizontal.push([cue.id,metrics.overflow]);
     if(metrics.bottom>h||metrics.following>h||!metrics.visibleNote)issues.push([cue.id,Math.round(metrics.bottom),Math.round(metrics.following),metrics.visibleNote]);
     await tap('#go');
   }
   assert.equal((await state()).nextCueId,null);
   assert.deepEqual((await state()).calledCueIds,seed.cues.map(c=>c.id));
   console.log('Called 24 in sequence, all IDs correct. GO top by cue',positions, 'horizontal overflow',horizontal,'call/follow crops',issues);
   await p.context().close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
});
