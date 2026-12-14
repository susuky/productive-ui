const run=require('./runner.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const data=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
const ui=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:view:v1')));
const audio=p=>p.locator('#recording').evaluate(a=>[a.currentTime,a.paused]);
const take=(p,name)=>p.screenshot({path:'output/'+name+'.png'});
const sample=require('../input/session.json');
async function tabTo(p,selector){
 for(let count=0;count<65;count++){
   if(await p.evaluate(sel=>document.activeElement.matches(sel),selector))return;
   await p.keyboard.press('Tab');
 }
 throw Error('Could not tab to '+ selector);
}
async function activate(p,sel){
 await tabTo(p,sel);
 await p.keyboard.press('Enter')
}
async function type(p,sel,text){
 await tabTo(p,sel);
 await p.keyboard.press('Control+a');
 await p.keyboard.insertText(text)
}
async function fetchFile(p,button,file){
 const [d]=await Promise.all([p.waitForEvent('download'),activate(p,button)]);
 await d.saveAs(file);
}
async function openFile(p,file){
 const [f]=await Promise.all([p.waitForEvent('filechooser'),activate(p,'#open')]);
 await f.setFiles(file);
 await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith("Opened"));
}
async function desktop(page){
 const original=require('./original-storage.json').origins[0].localStorage;
 const legacy=await page(1440,900,original);
 assert.deepEqual(await data(legacy),require('./original-save.json'));
 assert.match(await legacy.locator('article[data-id=R03]').innerText(),/Edited on the original/);
 await activate(legacy,'#undo');assert.deepEqual(await data(legacy),sample);
 console.log('Original local edit loaded, then undone via keyboard');
 await legacy.context().close();
 const p=await page();
 await openFile(p,'input/session.json');assert.deepEqual(await data(p),sample);
 await activate(p,'#play');await p.waitForFunction(()=>document.querySelector('audio').currentTime>0.15);await p.keyboard.press('Space');
 assert.equal((await audio(p))[1],true);
 await activate(p,'article[data-id=R02] .seek');assert.deepEqual(await audio(p),[4.2,true]);
 console.log('Open, play, pause, seek to R02',await audio(p));
 await activate(p,'article[data-id=R03] .choose');assert.equal((await ui(p)).selected,'R03');
 await type(p,'#find','north');assert.equal(await p.locator('article').count(),1);
 assert.equal((await ui(p)).selected,'R03');
 await activate(p,'#edit-selected');
 await type(p,'#note','Gate, "east"\nEdited by Zoë 梅');
 await type(p,'#start','9201');
 await p.keyboard.press('Escape');
 await activate(p,'article .choose');
 await p.reload();await p.waitForSelector('article');
 assert.equal((await ui(p)).selected,'R02');
 await type(p,'#find','east');
 await activate(p,'article .edit');
 assert.equal(await p.inputValue('#note'),'Gate, "east"\nEdited by Zoë 梅');
 assert.equal(await p.inputValue('#start'),'9201');
 await p.reload();await p.waitForSelector('#editor[open]');
 assert.equal(await p.inputValue('#start'),'9201');
 console.log('Filter, selection, note & time draft through Escape, switching rows, reopening and reload');
 for (const [start,end] of [['','10000'],['-1','10500'],['10000','10000'],['10501','10500'],['9200','20001'],['9200.5','10500']]){
  await type(p,'#start',start);if(start==='')await p.keyboard.press('Backspace');
  await type(p,'#end',end);await activate(p,'[type=submit]');
  assert.equal(await p.locator('#editor').isVisible(),true);
  assert.deepEqual(await data(p),sample);
 }
 console.log('Empty, negative, equal, crossed, out of bounds, fractional edits rejected');
 await take(p,'invalid-desktop');
 await type(p,'#start','9201');await type(p,'#end','10502');await activate(p,'[type=submit]');
 let edited=await data(p);assert.deepEqual(edited.regions[2],{...sample.regions[2],startMs:9201,endMs:10502,note:'Gate, "east"\nEdited by Zoë 梅'});
 await tabTo(p,'#move');await p.keyboard.press('ArrowRight');await tabTo(p,'#end-handle');await p.keyboard.press('Shift+ArrowRight');
 await tabTo(p,'#start-handle');await p.keyboard.press('ArrowLeft');
 const now=(await data(p)).regions[2];assert.equal(now.startMs,9201);assert.equal(now.endMs,10603);
 for(let i=0;i<3;i++) await p.keyboard.press('Control+z');
 assert.deepEqual(await data(p),edited);
 console.log('Exact times and notes saved. Keyboard move/end/start and Ctrl+Z x3 passed');
 await activate(p,'#preview');await p.waitForFunction(()=>!document.querySelector('audio').paused);
 const begin=await audio(p);assert.ok(begin[0]>=9.2 && begin[0]<9.55);await p.waitForFunction(()=>document.querySelector('audio').paused);
 assert.deepEqual(await audio(p),[10.502,true]);console.log('Preview',begin,'to',await audio(p));
 await activate(p,'#play');await p.waitForFunction(()=>document.querySelector('audio').currentTime>10.62);await p.keyboard.press('Space');
 await activate(p,'#add');await type(p,'#label','Added');await activate(p,'[type=submit]');assert.equal((await data(p)).regions.at(-1).id,'R06');
 await type(p,'#find','Added');await activate(p,'article .delete');assert.equal((await data(p)).regions.length,5);
 await activate(p,'#undo');assert.equal((await data(p)).regions.at(-1).label,'Added');await activate(p,'#undo');assert.deepEqual(await data(p),edited);
 console.log('Full playback resumed beyond preview boundary. Add, delete, undo delete, undo add passed');
 await type(p,'#find','east');
 assert.equal(await p.locator('article').count(),1);await take(p,'filtered-desktop');
 await fetchFile(p,'#save','output/transfer.json');await fetchFile(p,'#csv','output/regions.csv');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/transfer.json')),edited);
 assert.match(fs.readFileSync('output/regions.csv','utf8'),/""east""/);
 console.log('One visible row. Downloaded complete JSON, CSV');
 const fresh=await page();assert.equal(await data(fresh),null);
 await openFile(fresh,'output/transfer.json');assert.deepEqual(await data(fresh),edited);
 await activate(fresh,'#undo');assert.deepEqual(await data(fresh),sample);
 await activate(fresh,'article[data-id=R03] .edit');await type(fresh,'#start','9204');await activate(fresh,'button[type=submit]');
 assert.equal((await data(fresh)).regions[2].startMs,9204);
 await fresh.reload();await fresh.waitForSelector('article');
 await activate(fresh,'#undo');assert.deepEqual(await data(fresh),sample);
 console.log('Clean browser imported actual download. Undo, new edit, reload and undo passed');
}
async function drag(p,sel,dx,cdp){
 const box=await p.locator(sel).boundingBox(), x=box.x+box.width/2,y=box.y+box.height/2;
 if(cdp){
  const touch=(type,h=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+h,y:y+Math.sin(h)*2,radiusX:4,radiusY:4,id:1}]});
  await touch('touchStart');
  for(let i=1;i<=8;i++)await touch('touchMove',dx*i/8);
  await touch('touchEnd');
 }else{
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:8});await p.mouse.up()
 }
 await p.waitForTimeout(50);
}
async function interactions(page,w,h) {
 const p=await page(w,h);
 const cdp=w<600?await p.context().newCDPSession(p):null;
 await p.evaluate(()=>{window.taps=[]; for(const t of ['touchstart','touchend','pointerdown','pointerup','click']) document.addEventListener(t,e=>{const b=e.target.closest('button'); if(b?.id==='undo') window.taps.push([performance.now().toFixed(2),e.type,JSON.parse(localStorage.getItem('field-notes:v1'))?.history.length])})});
 const hit=sel=>cdp?p.tap(sel):p.click(sel);
 await hit('.marker[data-id=R03]');
 assert.equal((await ui(p)).selected,'R03');
 const wave=await p.locator('#wave').boundingBox();
 const move=w===1440?54:18;
 await drag(p,'#move',move,cdp);
 let d=await data(p),r=d.regions[2];
 assert.equal(r.endMs-r.startMs,1300);
 assert.equal(r.startMs,9200+Math.round(move*20000/wave.width)); assert.equal(d.history.length,1);
 console.log(w,'move',r.startMs,r.endMs);
 await drag(p,'#start-handle',-move,cdp);
 d=await data(p);assert.equal(d.regions[2].startMs,9200);assert.equal(d.regions[2].endMs,r.endMs);
 await drag(p,'#end-handle',move,cdp);
 d=await data(p);assert.equal(d.regions[2].endMs,r.endMs+Math.round(move*20000/wave.width));
 assert.equal(d.history.length,3); assert.equal(await p.evaluate(()=>scrollY),0);
 console.log(w,'start / end after trim',d.regions[2].startMs,d.regions[2].endMs);
 await take(p,'adjusted-'+w);
 const crossing=Math.round((d.regions[2].endMs-d.regions[2].startMs)*wave.width/20000)+8;
 await drag(p,'#start-handle',crossing,cdp);
 assert.deepEqual(await data(p),d);
 await hit('#undo');await hit('#undo');await hit('#undo');
 console.log('Immediate',w,(await data(p)).history.length);await p.waitForTimeout(450);
 console.log('Waited',w,(await data(p)).history.length,await p.evaluate(()=>window.taps));assert.deepEqual(await data(p),sample);
 await drag(p,'#move',-Math.round(0.227*wave.width),cdp);
 d=await data(p);assert.equal(d.regions[2].endMs-d.regions[2].startMs,1300);assert.ok(d.regions[2].startMs<d.regions[1].endMs);
 await take(p,'overlap-'+w);
 await p.reload();await p.waitForSelector('article');assert.deepEqual(await data(p),d);await hit('#undo');assert.deepEqual(await data(p),sample);
 console.log(w,'crossing rejected, undo x3, overlap, reload, undo passed');
 if(cdp){
  await hit('#edit-selected');
  await p.locator('#start').tap();await p.keyboard.press('Control+a');await p.keyboard.insertText('9207');
  await p.locator('#note').tap();await p.keyboard.insertText('Draft');
  const note=await p.inputValue('#note');
  await hit('#keep');await hit('.marker[data-id=R02]');await hit('.marker[data-id=R03]');await hit('#edit-selected');assert.equal(await p.inputValue('#note'),note);
  await hit('[type=submit]');assert.equal((await data(p)).regions[2].startMs,9207);
  await hit('#preview');await p.waitForFunction(()=>!document.querySelector('audio').paused);await p.waitForFunction(()=>document.querySelector('audio').paused);
  assert.deepEqual(await audio(p),[10.5,true]);
  console.log(w,'tapped dialog, retained draft, precise commit, preview stopped at 10.5');
 }
 await p.context().close();
}
run(async page=>{
 let fail=0;
 for(const [name,fn] of [...[[390,640],[320,480]].map(([w,h])=>[w,()=>interactions(page,w,h)])]) {
  try { await fn();console.log('PASS',name) }catch(e){console.error('FAIL',name,e);fail++}
 }
 process.exitCode=fail?1:0;
})
