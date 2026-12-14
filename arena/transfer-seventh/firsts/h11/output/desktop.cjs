require('./harness.cjs')(async(visit,assert,fs)=>{
 const old=JSON.parse(fs.readFileSync('output/starter-edited.json'));
 const sample=JSON.parse(fs.readFileSync('input/session.json'));
 let p=await visit(1440,900,'if(!localStorage.getItem("field-notes:v1"))localStorage.setItem("field-notes:v1",'+JSON.stringify(JSON.stringify(old))+')');
 const press=key=>p.keyboard.press(key);
 const value=sel=>p.locator(sel).inputValue();
 const text=sel=>p.locator(sel).textContent();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 const rec=()=>p.locator('#recording').evaluate(a=>[a.paused,a.currentTime]);
 const shot=name=>p.screenshot({path:'output/'+name+'.png'});
 const load=async()=>{await p.reload();await p.waitForSelector('article')};
 async function tab(sel){
  for(let i=0;i<70;i++){
   if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;
   await press('Tab')
  }
  throw new Error('Unable to tab to '+sel+' focused '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,180)))
 }
 async function enter(sel){await tab(sel);await press('Enter')}
 async function type(sel,val){
  await tab(sel);await press('Control+a');await press('Backspace');
  if(val)await p.keyboard.insertText(val)
 }
 async function open(file){
  const chooser=p.waitForEvent('filechooser');await enter('#open');await(await chooser).setFiles(file);
  await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'));
 }
 async function download(sel,target){
  const d=p.waitForEvent('download');await enter(sel);const a=await d;await a.saveAs(target);
  console.log('Saved',a.suggestedFilename(),target)
 }
 assert.deepEqual(await state(),old);assert.equal(await p.locator('article').count(),6);
 await enter('#undo');assert.equal((await state()).regions.length,5);
 await load();await enter('#undo');assert.deepEqual(await state(),sample);
 console.log('v1 existing edit + add history survived, undo on separate page loads matched starter');
 await open('input/session.json');assert.deepEqual(await state(),sample);
 await p.waitForTimeout(2400);await shot('1440-ready');
 await enter('article[data-id=R02] .seek');assert.equal((await rec())[1],4.2);
 await enter('#play');await p.waitForTimeout(320);assert((await rec())[1]>4.2);
 await press('Space');assert((await rec())[0]);await enter('#rewind');assert.equal((await rec())[1],0);
 console.log('Open sample, seek north Bell, full playback, pause and return');
 await tab('#ruler');await press('ArrowRight');assert.equal((await rec())[1],0.1);
 await tab('.band.active .move');await press('ArrowDown');assert.equal(await text('#current-id'),'R03');
 await press('Shift+ArrowRight');await press('Tab');await press('ArrowRight');await press('Tab');await press('Alt+ArrowLeft');
 const adjusted=await state();
 assert.deepEqual(adjusted.regions[2],{...sample.regions[2],startMs:9310,endMs:10599});assert.equal(adjusted.history.length,3);
 await press('p');await p.waitForTimeout(280);const [paused,t]=await rec();assert(!paused&&t>=9.31&&t<10.599);
 await p.waitForFunction(()=>document.querySelector('#recording').paused);assert.equal((await rec())[1],10.599);
 console.log('Keyboard selection, entire move +100, trim +10 / -1, preview',t,'to 10.599 s');
 await enter('#edit');
 await type('#note','Draft north, "east"\nZoë');
 await press('Escape');await enter('article[data-id=R01] .choose');
 await type('#find','east');assert.equal(await p.locator('article').count(),1);
 await enter('article[data-id=R03] .edit');assert.equal(await value('#note'),'Draft north, "east"\nZoë');
 await load();await p.waitForSelector('#editor[open]');
 assert.equal(await text('#current-id'),'R03');assert.equal(await value('#find'),'east');assert.equal(await value('#note'),'Draft north, "east"\nZoë');
 console.log('Draft and filter restored after Escape, switching, reload');
 for(const [s,e] of [['','10000'],['-1','10000'],['9.5','10000'],['10000','10000'],['10001','10000'],['1','20001']]){
  await type('#start',s);await type('#end',e);await enter('button[type=submit]');
  assert((await text('#error')).length);assert.deepEqual(await state(),adjusted);
 }
 await shot('invalid');
 await type('#start','5200');await type('#end','7001');await enter('button[type=submit]');
 const saved=await state();
 assert.equal(saved.regions[2].note,'Draft north, "east"\nZoë');assert.equal(saved.regions[2].startMs,5200);assert.equal(saved.regions[2].endMs,7001);
 assert.deepEqual(saved.history.at(-1).before,adjusted.regions[2]);
 assert.deepEqual(saved.regions[2].tags,['east']);
 assert.deepEqual(saved.regions.filter(r=>r.id!=='R03'),sample.regions.filter(r=>r.id!=='R03'));
 console.log('Six invalid edits unchanged, valid overlap committed with metadata');
 await type('#find','R02');assert.equal(await p.locator('article').count(),1);assert.equal(await text('#current-id'),'R03');
 await shot('filtered');
 await download('#save','output/exported.json');
 await download('#csv','output/exported.csv');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/exported.json')),saved);
 await p.context().close();
 p=await visit();assert.equal(await state(),null);await open('output/exported.json');
 assert.deepEqual(await state(),saved);assert.equal(await text('#current-id'),'R03');
 await enter('#undo');assert.deepEqual(await state(),adjusted);
 console.log('Actual exported file in empty second context restored all data. Undo matched prior state');
 await enter('#add');await p.keyboard.type('Test');
 await type('#start','0');await type('#end','20000');await enter('button[type=submit]');
 const add=await state();assert.equal(add.regions.at(-1).id,'R06');
 await enter('[data-id=R06] .delete');assert.equal((await state()).regions.length,5);
 await load();await enter('#undo');assert.deepEqual(await state(),add);
 await enter('#undo');assert.deepEqual(await state(),adjusted);
 console.log('Continued editing on clean browser: add, delete, reload, undo in order');
 for(const [part,dx] of [['move',22],['start',-8],['end',17]]){
  const box=await p.locator('.band.active .'+part).boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  const before=await state();
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:9});await p.mouse.up();
  const after=await state();
  assert.equal(after.history.length,before.history.length+1);
  assert.equal(await p.locator('dialog[open]').count(),0);
  console.log('Mouse',part,dx,after.history.at(-1).after)
 }
 await shot('desktop-drag');
});
