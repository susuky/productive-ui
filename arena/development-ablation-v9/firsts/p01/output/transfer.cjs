const {run}=require('./desk.cjs'),assert=require('node:assert/strict'),fs=require('fs');
const label=process.argv[2]||'pass';
run(async({p,tap,shot,touch,width,ctx,url})=>{
 const key='cue-desk:'+new URL(url).pathname;
 const data=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const search=async q=>{
  if(touch)await tap('#switch');else await p.keyboard.press('/');
  await p.locator('#query').fill(q)
 };
 const file=async kind=>{
  if(touch)await tap('#filesButton');
  const pending=p.waitForEvent(kind==='open'?'filechooser':'download');
  await tap('[data-file="'+kind+'"]:visible');
  const result=await pending;
  if(kind==='open')return result;
  const path='output/'+label+'-'+width+'-'+(await p.locator('#saveStatus.failed').count()?'rescue-':'')+result.suggestedFilename().replaceAll(' ','_');await result.saveAs(path);return path;
 };
 const settle=async()=>p.waitForTimeout(180);
 const seed=await data(), pos=await p.locator('#go').boundingBox();
 assert.deepEqual(seed,require('../input/product/show.json'));
 await search('3.5');
 await p.selectOption('#dept','LX');
 assert.equal(await p.locator('.cueRow').count(),1);
 await tap('[data-choose="C-008"]');await settle();await shot(label+'-next');
 const jump=await data();
 await tap('#liveCue .edit');
 const note='Watch the window in the top corner.\nStand by for the second movement. Keep the light until stage right is clear.';
 await p.fill('#note',note);
 await tap('.primary');await settle();await shot(label+'-long');
 assert.equal((await data()).cues[7].note,note);
 if(touch)assert.deepEqual(await p.locator('#go').boundingBox(),pos);
 await tap('#go');await tap('#undo');await p.reload();await p.locator('.current').waitFor();
 const resumed=await data();assert.equal(resumed.cues[7].note,note);assert.equal(resumed.nextCueId,'C-008');
 await tap('#liveCue .edit');await tap('.primary');assert.deepEqual(await data(),resumed);
 await tap('#undo');assert.deepEqual(await data(),jump);
 console.log('note, go/undo, restore, unchanged save OK');
 const modify='#following [data-edit="C-010"]';
 if(touch){
   const hit=await p.locator(modify).boundingBox();await p.touchscreen.tap(hit.x+hit.width-4,hit.y+hit.height-4);
 }else await tap(modify);
 await p.locator('dialog#editor').waitFor();
 await p.fill('#trigger','Window closes, “now”');
 await p.fill('#action','Close front gauze\nHold, then check left');
 await p.fill('#note','等確認後再降下。\n"Après"');
 await p.selectOption('#position','8');await tap('.primary');await settle();await shot(label+'-corrected');
 const edited=await data();
 assert.equal(edited.cues[8].id,'C-010');assert.deepEqual(edited.cues[9],seed.cues[8]);
 assert.equal(edited.nextCueId,'C-008');assert.equal(await p.evaluate(()=>document.activeElement.dataset.edit),'C-010');
 await search('C-010');await p.selectOption('#dept','FLY');
 const json=await file('json'),csv=await file('csv');
 assert.deepEqual(JSON.parse(fs.readFileSync(json)),edited);
 require('child_process').execFileSync('python3',['-c',`import csv,json
assert list(csv.DictReader(open("${csv}",encoding="utf-8-sig",newline=""))) == json.load(open("${json}"))["cues"]`]);
 await tap(touch?'#sheetUndo':'#undo');assert.deepEqual(await data(),jump);
 const chooser=await file('open');await chooser.setFiles(json);
 await p.waitForFunction(()=>document.querySelector('#following .preview .edit')?.dataset.edit==='C-010');
 await p.reload();await p.locator('.current').waitFor();assert.deepEqual(await data(),edited);
 await tap('#undo');assert.deepEqual(await data(),jump);
 console.log('touch edge, edited focus, move, filtered CSV+JSON, reimport and undo OK');
 await search('nothing will match');await tap('.empty button');
 if(touch){
  const cdp=await ctx.newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:130,y:405}]});
  for(let y=380;y>190;y-=18){
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:130,y}]});
   await p.waitForTimeout(25);
  }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(600);
  const read=()=>p.locator('#rows').evaluate(r=>r.scrollTop);
  const before=await read();assert(before>0);
  await tap('#switch');await tap('#switch');const after=await read();
  console.log('sheet offset',before,after);assert.equal(before,after);
  await tap('#locateNext');await tap('#switch');
 }else{
  await p.keyboard.press('/');await p.keyboard.type('g');assert.deepEqual(await data(),jump);
  await p.keyboard.press('Escape');assert(await p.locator('#go:focus').count());
 }
 const bad=await file('open');await bad.setFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await tap('#notice button');assert.deepEqual(await data(),jump);
 await p.evaluate(()=>{window.saveOriginal=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('No space')}});
 await tap('#go');await settle();await shot(label+'-failed-storage');
 assert(await p.locator('#saveStatus.failed').isVisible());assert.deepEqual(await data(),jump);
 const recovery=JSON.parse(fs.readFileSync(await file('json')));assert.equal(recovery.nextCueId,'C-009');
 await p.evaluate(()=>{Storage.prototype.setItem=window.saveOriginal});await tap('#undo');
 assert.deepEqual(await data(),jump);assert.equal(await p.locator('#saveStatus.failed').count(),0);
 console.log('invalid import, failed write, export recovery and resumed save OK',width);
});
