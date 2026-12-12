// From this directory, run node checks.cjs using Playwright + Chrome.
const fs=require('node:fs');
const http=require('node:http');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const data=require('./night.json');
const fixtures=[[1440,900],[390,640],[320,480]];
async function run(job) {
 const server=http.createServer((req,res)=>{
  const name=req.url==='/'?'index.html':req.url.slice(1);
  if(!['index.html','app.js','style.css','art.js','night.json'].includes(name))return res.writeHead(404).end();
  const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json'};
  res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]+'; charset=utf-8'});
  res.end(fs.readFileSync(name));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});
  console.log('Chrome',browser.version());
  const home='http://127.0.0.1:'+server.address().port+'/';
  for(const [width,height] of fixtures){
   const context=await browser.newContext({viewport:{width,height},hasTouch:width<800});
   const p=await context.newPage();
   p.on('pageerror',e=>console.log('page error',String(e)));
   p.setDefaultTimeout(3500);
   await p.goto(home);
   await p.waitForSelector('.active');
   await job(p,width,height,home,browser);
   await context.close();
  }
 }finally{await browser?.close();server.close()}
}
module.exports=run;
async function checkNight(p,w,h,home,browser){
 const mob=w<800;
 const act=async l=>mob?l.tap():l.click();
 const click=async s=>act(p.locator(s));
 const pick=async id=>act(p.locator('.select').filter({has:p.locator('.sub b',{hasText:new RegExp('^'+id+'$')})}));
 const move=(id,direction)=>p.getByRole('button',{name:'Move '+id+' '+direction,exact:true});
 const text=async s=>(await p.locator(s).innerText()).trim();
 const ids=()=>p.locator('li:visible .sub b').allTextContents();
 const nextId=()=>text('#next span');
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('hollow-ridge.observing-night.v1')));
 const checkNoScroll=async(target=p)=>assert.equal(await target.evaluate(()=>document.documentElement.scrollWidth),w);
 const search=s=>p.locator('#query').fill(s);
 const visible=async s=>{
  const r=await p.locator(s).boundingBox();
  assert(r && r.y>=0 && r.y+r.height<=h+1,JSON.stringify({s,r,h}));
 };
 const download=async()=>{
  const wait=p.waitForEvent('download');
  await click('#download');
  const d=await wait;
  assert.match(d.suggestedFilename(),/\.json$/);
  return fs.readFileSync(await d.path());
 };
 const reload=async()=>{await p.reload();await p.waitForSelector('.active')};
 const note=async value=>{
  if(!await p.locator('#note').isVisible())await click('#showNote');
  await p.locator('#note').fill(value);
 };
 const expected=structuredClone(data);
 assert.deepEqual(await state(),data);
 assert.deepEqual(await ids(),data.targets.map(t=>t.id));
 assert.equal(await nextId(),'M 45');
 await checkNoScroll();
 await click('#observed');
 assert.equal(await nextId(),'NGC 869');
 await reload();
 await pick('M 45');
 await click('#observed');
 assert.equal(await nextId(),'M 45');
 assert.deepEqual(await state(),data);
 await search('dOubLe');
 assert.deepEqual(await ids(),['NGC 869','NGC 884']);
 await pick('NGC 884');
 await click('#skipped');
 assert.equal(await nextId(),'M 45');
 const edits='Bright orange star.\n  Second line — 一起看星星\n\nSame object?';
 await note(edits);
 expected.targets[4].note=edits;
 expected.targets[4].status='skipped';
 await pick('NGC 869');
 assert.equal(await p.locator('#note').inputValue(),data.targets[1].note);
 await pick('NGC 884');
 assert.equal(await p.locator('#note').inputValue(),edits);
 await reload();
 assert.deepEqual(await state(),expected);
 await search('ngc884');
 assert.deepEqual(await ids(),['NGC 884']);
 await click('#skipped');
 expected.targets[4].status='planned';
 assert.deepEqual(await state(),expected);
 await search('');
 const up=move('NGC 884','up');
 await up.focus();await p.keyboard.press('Enter');
 assert(await up.evaluate(b=>b===document.activeElement));
 assert(await up.evaluate(b=>b.matches(':focus-visible')));
 for(let i=0;i<3;i++)await act(up);
 expected.targets.unshift(...expected.targets.splice(4,1));
 assert.deepEqual(await state(),expected);
 assert.equal(await nextId(),'NGC 884');
 await reload();
 assert.deepEqual(await state(),expected);
 await search("orion's");
 assert.deepEqual(await ids(),['M 42','M 43']);
 await pick('M 43');
 await click('#observed');
 expected.targets.find(t=>t.id==='M 43').status='observed';
 assert.equal(await nextId(),'NGC 884');
 assert.deepEqual(await state(),expected);
 const buffer=await download();
 assert.deepEqual(JSON.parse(buffer),expected);
 await checkNoScroll();
 await search('missing');
 assert(await p.locator('#empty').isVisible());
 await click('#next');
 assert.equal(await text('.active .sub b'),'NGC 884');
 assert.equal(await p.locator('#query').inputValue(),'');
 await pick('M 1');
 await visible('#skipped');await click('#skipped');
 assert.equal(await text('.active .sub b'),'M 1');
 await visible('#skipped');await click('#skipped');
 assert.deepEqual(await state(),expected);
 const other=await browser.newContext({viewport:{width:w,height:h},hasTouch:mob});
 const q=await other.newPage();q.setDefaultTimeout(3500);
 await q.goto(home);await q.waitForSelector('.active');
 const importFile=async(buf)=>{
  const picker=q.waitForEvent('filechooser');
  await act(q.locator('#open'));
  await(await picker).setFiles({name:'saved.json',mimeType:'application/json',buffer:buf});
 };
 await importFile(Buffer.from('bad'));
 await q.waitForSelector('#error');
 await importFile(buffer);
 await act(q.locator('button[value=cancel]'));
 assert.equal(await q.locator('.sub b').first().textContent(),'M 45');
 await importFile(buffer);await act(q.locator('#replace'));
 await q.waitForSelector('#detail[data-id="NGC 884"]');
 assert.equal(await q.locator('#note').inputValue(),edits);
 await q.reload();
 await q.waitForSelector('#detail[data-id="NGC 884"]');
 assert.deepEqual(await q.evaluate(()=>JSON.parse(localStorage.getItem('hollow-ridge.observing-night.v1'))),expected);
 await act(q.locator('#observed'));
 assert.equal(await q.locator('#next span').textContent(),'M 45');
 await checkNoScroll(q);await other.close();
 for(const t of expected.targets.filter(t=>t.status==='planned')){
  await click('#next');await click('#observed');
 }
 assert.equal(await text('#next'),'Night complete');
 await click('#observed');
 assert.equal(await nextId(),'M 1');
 console.log(w+'×'+h,'all workflow checks passed');
}
if(require.main===module)run(checkNight);
