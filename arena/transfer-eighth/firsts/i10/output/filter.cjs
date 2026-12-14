const {chromium}=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const {strict:assert}=require('node:assert');
const {execFileSync}=require('node:child_process');
const target='output/'+process.argv[2];
if(!process.argv[2]) throw Error('Choose a run name');
fs.mkdirSync(target);
const log=(...data)=>{const line=JSON.stringify(data);console.log(line);fs.appendFileSync(target+'/checks.log',line+'\n')};
const seed=JSON.parse(fs.readFileSync('input/show.json'));
let url, browser, page, ctx;
const failures=[], violations=[];
const send=http.createServer((req,res)=>{
 const file=req.url.split('/').pop()||'index.html';
 const ext=file.split('.').pop();
 const type={html:'text/html',css:'text/css',js:'application/javascript',json:'application/json'}[ext];
 if(!type||!fs.existsSync('site/'+file)){res.writeHead(404).end();return}
 res.writeHead(200,{'content-type':type+'; charset=utf-8'});res.end(fs.readFileSync('site/'+file));
});
const cue=id=>'[data-id="C-'+String(id).padStart(3,'0')+'"]';
const snap=name=>page.screenshot({path:target+'/'+name+'.png'});
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+location.pathname)));
const checkNext=async(n,called)=>{
 const data=await read();
 assert.equal(data.nextCueId,n?seed.cues[n-1].id:null);
 if(called)assert.deepEqual(data.calledCueIds,called.map(i=>seed.cues[i-1].id));
 assert.equal(data.cues.length,24);
};
const tabTo=async(selector,reverse=false)=>{
 for(let i=0;i<64;i++){
  if(await page.locator(selector+':focus').count())return;
  await page.keyboard.press(reverse?'Shift+Tab':'Tab');
 }
 throw Error('Cannot reach '+selector+' by Tab');
};
const enter=async(sel,rev=false)=>{await tabTo(sel,rev);await page.keyboard.press('Enter')};
const tap=async(sel)=>page.locator(sel).tap();
const type=async text=>{await page.keyboard.press('Control+a');await page.keyboard.type(text)};
const makePage=async(width,height,existing=false)=>{
 const phone=width<800;
 if(!existing){
  if(ctx)await ctx.close();
  ctx=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone});
  await ctx.route('**/*',route=>{if(route.request().url().startsWith(url))return route.continue();violations.push(route.request().url());return route.abort()});
 }
 page=await ctx.newPage();page.setDefaultTimeout(3000);
 page.on('pageerror',e=>violations.push(e.message));
 page.on('console',e=>{if(e.type()==='error')violations.push(e.text())});
 await page.goto(url);
 await page.locator('#next-title').waitFor({state:'attached'});
 await page.waitForFunction(()=>!!document.querySelector('#rows li'));
 const actual=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]);
 log('viewport',actual,existing?'reopen':'fresh');
 assert.deepEqual(actual.slice(0,4),[width,height,width,1]);
 assert.equal(actual[4]>0,phone);
};
const note='Hold GO, "7"\nAprès — 待全暗再降下。';
async function download(selector,name){
 await enter('#files');
 const pending=page.waitForEvent('download');
 await enter(selector);
 const file=await pending;
 await file.saveAs(target+'/'+name);
 return fs.readFileSync(target+'/'+name,'utf8');
}
async function filter(){
 await makePage(1440,900);
 await page.keyboard.press('Space');
 await checkNext(2,[1]);
 await tabTo('#filter');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
 assert.equal(await page.locator('#filter').inputValue(),'LX');
 const expected=seed.cues.filter(c=>c.department==='LX').map(c=>c.id);
 const visible=async()=>page.locator('#rows li').evaluateAll(rows=>rows.map(row=>row.dataset.id));
 assert.deepEqual(await visible(),expected);
 await enter(cue(1)+' .row-entry');
 await tabTo('#position');await page.keyboard.press('End');await enter('#editor [type=submit]');
 await checkNext(2,[1]);assert.equal((await read()).cues.at(-1).id,'C-001');
 assert.deepEqual(await visible(),[...expected.slice(1),'C-001']);
 await page.keyboard.press('g');await checkNext(3,[1,2]);
 await page.keyboard.press('Control+z');await checkNext(2,[1]);
 assert.equal((await read()).cues.at(-1).id,'C-001');
 await page.keyboard.press('Control+z');await checkNext(2,[1]);assert.deepEqual((await read()).cues,seed.cues);
 await page.keyboard.press('/');await page.keyboard.type('SND 1');assert(await page.locator('#empty').isVisible());
 await enter('#reset');assert.equal((await visible()).length,24);await checkNext(2,[1]);
 log('keyboard department filter, moved called LX 1 to position 24 while SND 1 was hidden and next, called hidden SND 1, independent undos restored edited and original orders, empty filters cleared');
}
(async()=>{
 await new Promise(ok=>send.listen(0,'127.0.0.1',ok));
 url='http://127.0.0.1:'+send.address().port+'/shows/window/';
 try {
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  for(const [name,task] of [['filter',filter]]) {
   try {await task();log(name,'pass')}catch(e){failures.push(name);log(name,'failed',String(e.stack),await page.evaluate(()=>[document.activeElement.outerHTML.slice(0,200),document.querySelector('#next-cue h3')?.textContent]).catch(()=>null));await snap('failed-'+name).catch(()=>{});}
  }
  log('errors and outside requests',violations);
  if(violations.length||failures.length)process.exitCode=1;
 } finally {
   if(browser)await browser.close();send.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
