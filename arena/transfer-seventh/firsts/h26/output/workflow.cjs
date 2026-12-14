require('./runtime.cjs')(async({start,assert,fs})=>{
 const sample=JSON.parse(fs.readFileSync('input/session.json')),legacy=JSON.parse(fs.readFileSync('output/legacy.json')),key='field-notes:v1',log=console.log;
 let p=await start(1440,900,[{name:key,value:JSON.stringify(legacy)}]);
 const data=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),press=k=>p.keyboard.press(k);
 const row=id=>'article[data-id="'+id+'"]',wave=id=>'.clip[data-id="'+id+'"]';
 const tab=async s=>{
  for(let i=0;i<56;i++){
   if(await p.locator(s).evaluate(el=>el===document.activeElement))return;
   await press('Tab')
  }
  throw Error('Could not tab to '+s)
 };
 const run=async s=>{await tab(s);await press('Enter')};
 const type=async(s,v)=>{await tab(s);await press('Control+a');await p.keyboard.insertText(v)};
 const download=async(s,to)=>{
  await tab(s);const [file]=await Promise.all([p.waitForEvent('download'),press('Enter')]);await file.saveAs('output/'+to);
  return fs.readFileSync('output/'+to,'utf8')
 };
 const open=async file=>{
  await p.context().close();p=await start();assert.equal(await data(),null);const chooserEvent=p.waitForEvent('filechooser',{timeout:4000});
  await tab('#open');await p.waitForTimeout(200);await press('Enter');const chooser=await chooserEvent;
  await chooser.setFiles('output/'+file);await p.getByRole('status').filter({hasText:'Opened'}).waitFor()
 };
 const save='[type=submit]';
 assert.deepEqual(await data(),legacy);await run('#undo');assert.deepEqual((await data()).regions,sample.regions);
 log('Native v1 history restored and reversed after upgrade');
 await run('#redo');assert.deepEqual((await data()).regions,legacy.regions);await press('Control+z');
 await run(row('R03')+' .edit');await run(save);assert.equal((await data()).workspace.redo.length,1);log('Unchanged save retained redo');
 await run(wave('R03'));await press('Shift+ArrowRight');await tab('#trim-start');await press('ArrowLeft');await tab('#trim-end');await press('Alt+ArrowRight');
 let snap=await data();assert.equal(snap.history.length,3);
 assert.deepEqual(snap.regions[2],{...sample.regions[2],startMs:9290,endMs:10601});log('Keyboard translate + both endpoint adjustments',snap.regions[2]);
 await p.screenshot({path:'output/keyboard.png'});
 const audio=()=>p.locator('audio').evaluate(e=>({at:e.currentTime,paused:e.paused}));
 await run(row('R03')+' .seek');assert.equal((await audio()).at,9.29);
 await run('#preview');await p.waitForFunction(()=>!document.querySelector('audio').paused);
 const playback=await audio();assert.ok(playback.at>=9.29&&playback.at<10.601);
 await p.waitForFunction(()=>document.querySelector('audio').paused);assert.equal((await audio()).at,10.601);
 log('Preview',playback,'to',await audio());
 await run('#rewind');await run('#play');await p.waitForFunction(()=>document.querySelector('audio').currentTime>.2);
 await press('Space');const full=await audio();assert.ok(full.paused&&full.at>.2);log('Normal play and pause',full);
 await run(row('R03')+' .edit');
 for(const [a,b] of [['9600','9600'],['9600','8200'],['-1','8200'],['1.5','9000'],['1500','20001'],['','11000']]){
  await type('#start',a);await type('#end',b);await run(save);assert.ok(await p.locator('#error').isVisible());assert.deepEqual((await data()).regions,snap.regions);assert.deepEqual((await data()).history,snap.history)
 }
 log('Empty, reversed, equal, out-of-bounds and fractional values kept region and history');
 await type('#start','5401');await type('#end','9600');await type('#note','East, "gate" — bell');await press('Enter');await p.keyboard.insertText('東京');
 await run(save);snap=await data();assert.equal(snap.regions[2].startMs,5401);assert.equal(snap.regions[2].endMs,9600);
 assert.equal(snap.regions[2].note,'East, "gate" — bell\n東京');assert.equal(snap.regions[1].endMs,6100);log('Saved exact ms and overlapping regions');
 await run('#add');await type('#label','New region');await run(save);assert.equal((await data()).regions.at(-1).id,'R06');
 await run(row('R06')+' .delete');assert.deepEqual((await data()).regions,snap.regions);
 await press('Control+z');assert.equal((await data()).regions.at(-1).label,'New region');await press('Control+z');assert.deepEqual((await data()).regions,snap.regions);log('Added, deleted, undid delete and undid add');
 await run(row('R02')+' .edit');await type('#note','Unsaved north');await press('Escape');
 await run(row('R03')+' .row');await type('#find','east');assert.equal(await p.locator('article:visible').count(),1);
 await p.reload();await p.waitForSelector('article:visible');
 assert.equal((await data()).workspace.selectedId,'R03');assert.equal(await p.inputValue('#find'),'east');assert.equal((await data()).workspace.drafts[0].fields.note,'Unsaved north');
 log('Retained selection, filter and R02 draft across active navigation & reload');await p.screenshot({path:'output/filtered.png'});
 const actual=JSON.parse(await download('#save','transfer.json'));
 assert.deepEqual(actual,await data());assert.deepEqual(actual.regions,snap.regions);assert.deepEqual(actual.recording,sample.recording);
 for(let n of [0,1,3,4])assert.deepEqual(actual.regions[n],sample.regions[n]);
 await download('#csv','regions.csv');log('Filtered downloads',actual.regions.length,actual.history.length,actual.workspace.drafts);
 await open('transfer.json');assert.deepEqual(await data(),actual);assert.equal(await p.locator('article:visible').count(),5);
 await run('#undo');assert.deepEqual((await data()).regions[2],actual.history.at(-1).before);log('Independent restore & undo matched complete last edit');
 await run(row('R02')+' .edit');assert.equal(await p.inputValue('#note'),'Unsaved north');await run(save);
 const continued=JSON.parse(await download('#save','continued.json'));assert.equal(continued.regions[1].note,'Unsaved north');
 await open('continued.json');assert.deepEqual(await data(),continued);await run('#undo');assert.deepEqual((await data()).regions[1],sample.regions[1]);log('Resumed draft, saved, opened downloaded continuation in second clean context, undid to untouched R02');
 await p.evaluate(()=>{window.orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('Test storage full')}});
 await run('#undo');await p.locator('#storage').waitFor();
 await p.evaluate(()=>Storage.prototype.setItem=window.orig);await run('#retry');await p.locator('#storage').waitFor({state:'hidden'});
 assert.equal((await data()).history.length,continued.history.length-2);log('Local storage failure showed retry. Retry saved the pending operation.')
})
