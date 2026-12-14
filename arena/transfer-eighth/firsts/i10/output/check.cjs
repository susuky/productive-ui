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
async function desktop(){
 await makePage(1440,900);
 assert.deepEqual(await read(),seed);
 await page.keyboard.press('Space');await checkNext(2,[1]);await page.keyboard.press('Control+z');await checkNext(1,[]);
 await page.keyboard.down('Space');await page.keyboard.down('Space');await page.keyboard.up('Space');
 await checkNext(2,[1]);
 log('Space, hold suppression, Ctrl+Z');
 await page.keyboard.press('/');await type('House g ');await checkNext(2,[1]);await type('C-016');
 assert.equal(await page.locator('#rows li').count(),1);
 await enter(cue(16)+' .jump');
 await checkNext(16,[1]);
 await page.keyboard.press('Space');await checkNext(17,[1,16]);
 await page.keyboard.press('g');await checkNext(18,[1,16,17]);
 await enter('#correct',true);
 await tabTo('#trigger');await type('GO on the word glow');
 await tabTo('#action');await type('Bring lights to 42%');
 await tabTo('#notes');await type('Hold GO, "7"');await page.keyboard.press('Enter');await page.keyboard.insertText('Après — 待全暗再降下。');
 await checkNext(18,[1,16,17]);
 await tabTo('#position');await page.keyboard.press('ArrowDown');
 await enter('#editor [type=submit]');
 await checkNext(18,[1,16,17]);
 let edited=(await read()).cues[18];
 assert.equal(edited.id,'C-018');assert.equal(edited.trigger,'GO on the word glow');assert.equal(edited.action,'Bring lights to 42%');assert.equal(edited.note,note);
 assert.equal(await page.locator('#query').inputValue(),'C-016');
 log('ID search, cue jump and skip, LX/SND 12, field safety, move and update LX 12.5 with filter');
 await page.close();await makePage(1440,900,true);await checkNext(18,[1,16,17]);assert.deepEqual((await read()).cues[18],edited);
 await page.keyboard.press('Control+z');await checkNext(18,[1,16,17]);assert.deepEqual((await read()).cues,seed.cues);
 log('new page restored state and undid composite edit only');
 await page.keyboard.press('/');
 await type('LX 12.5');assert.equal(await page.locator('#rows li').count(),1);
 await enter(cue(18)+' .row-entry');await tabTo('#trigger');await type(edited.trigger);
 await tabTo('#action');await type(edited.action);
 await tabTo('#notes');await page.keyboard.press('Control+a');await page.keyboard.insertText(note);
 await tabTo('#position');await page.keyboard.press('ArrowDown');await enter('#editor [type=submit]');
 await page.keyboard.press('g');
 await checkNext(20,[1,16,17,18]);
 const data=await read();
 const exported=JSON.parse(await download('#download','handoff.json'));
 assert.deepEqual(exported,data);
 await download('#csv','sheet.csv');
 execFileSync('python3',['-c',`import csv,json
rows=list(csv.DictReader(open('${target}/sheet.csv',newline='',encoding='utf-8-sig')))
assert len(rows)==24 and rows==json.load(open('${target}/handoff.json'))['cues']
`]);
 log('JSON and CSV downloaded with one search match; compared all 24 ordered rows incl. IDs, comma, quotes, Unicode and newline');
 await browser.close();ctx=null;
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 await makePage(1440,900);
 const openFile=async file=>{
  const pending=page.waitForEvent('filechooser');await enter('#open');
  await (await pending).setFiles(file);await page.locator('#confirm').waitFor();
 };
 await openFile({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"cues":[]}')});
 assert.equal(await page.locator('#accept').isVisible(),false);
 await page.keyboard.press('Escape');assert.deepEqual(await read(),seed);
 await openFile(target+'/handoff.json');await enter('#accept');
 assert.deepEqual(await read(),data);await page.keyboard.press('Control+z');
 await checkNext(18,[1,16,17]);assert.deepEqual((await read()).cues[18],edited);
 await page.keyboard.press('Space');await checkNext(20,[1,16,17,18]);
 log('separate Chromium process rejected invalid file, opened exported JSON, undid last GO then continued');
 await page.keyboard.press('/');await type('C-024');await enter(cue(24)+' .jump');
 await page.keyboard.press('Space');await checkNext(null,[1,16,17,18,24]);assert(await page.locator('#go').isDisabled());
 await page.keyboard.press('Control+z');await checkNext(24,[1,16,17,18]);
 await page.keyboard.press('/');await type('C-001');await enter(cue(1)+' .jump');
 await page.keyboard.press('Space');await page.keyboard.press('Control+z');await checkNext(1,[1,16,17,18]);
 await page.keyboard.press('Control+z');await checkNext(24,[1,16,17,18]);log('end state, undo call of previously called cue and undo choice');
}
async function phone(width,height){
 await makePage(width,height);
 assert.deepEqual(await read(),seed);
 const hit=await page.locator('#go').boundingBox();assert(hit.y+hit.height<=height);
 await tap('#go');await checkNext(2,[1]);await tap('#undo');await checkNext(1,[]);
 await tap('#sheet-tab');await tap('#query');await page.keyboard.type('C-019');
 await tap(cue(19)+' .jump');await checkNext(19,[]);
 if(width===390)await snap('calling-'+width);
 await tap('#correct');await tap('#trigger');await type('Ready GO at coda');
 await tap('#action');await type('Fade at 7%');
 await tap('#notes');await page.keyboard.press('Control+a');await page.keyboard.insertText(note);await checkNext(19,[]);
 await tap('#earlier');await tap('#later');await tap('#earlier');
 assert.equal(await page.locator('#position').inputValue(),'17');
 if (width===320) await snap('editor-'+width);
 const longest=await page.locator('#position').evaluate(field=>{
  const styles=getComputedStyle(field), canvas=document.createElement('canvas').getContext('2d');
  canvas.font=styles.fontWeight+' '+styles.fontSize+' '+styles.fontFamily;
  const needed=Math.max(...Array.from(field.options,o=>canvas.measureText(o.textContent).width));
  return {available:field.clientWidth-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight),needed};
 });log('position control',width,longest);assert(longest.available>=longest.needed);
 await tap('#editor [type=submit]');
 assert.equal((await read()).cues[17].note,note);await checkNext(19,[]);
 await tap('#go');await checkNext(18,[19]);
 await page.close();await makePage(width,height,true);await checkNext(18,[19]);await tap('#undo');await checkNext(19,[]);
 await tap('#sheet-tab');if(width===320)await snap('sheet-'+width);
 await tap('#query');await page.keyboard.type('C-019');await tap(cue(19)+' .row-entry');assert.equal(await page.locator('#notes').inputValue(),note);
 await tap('#editor .actions .dismiss');await tap('#calling-tab');await tap('#undo');await checkNext(19,[]);assert.deepEqual((await read()).cues,seed.cues);
 await tap('#files');const pending=page.waitForEvent('download');await tap('#download');await (await pending).saveAs(target+'/'+width+'.json');
 const file=JSON.parse(fs.readFileSync(target+'/'+width+'.json'));assert.deepEqual(file,await read());
 await tap('#go');await checkNext(20,[19]);await tap('#files');
 const load=page.waitForEvent('filechooser');await tap('#open-mobile');await (await load).setFiles(target+'/'+width+'.json');await tap('#accept');await checkNext(19,[]);
 await tap('#undo');await checkNext(1,[]);
 log('touch',width,'GO/undo, filter, jump, edit fields, tap move up/down, reorder, reopen, cancel and undo, JSON transfer and undo selection');
}
(async()=>{
 await new Promise(ok=>send.listen(0,'127.0.0.1',ok));
 url='http://127.0.0.1:'+send.address().port+'/shows/window/';
 try {
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  for(const [name,task] of [['desktop',desktop],['phone390',()=>phone(390,640)],['phone320',()=>phone(320,480)]]) {
   try {await task();log(name,'pass')}catch(e){failures.push(name);log(name,'failed',String(e.stack),await page.evaluate(()=>[document.activeElement.outerHTML.slice(0,200),document.querySelector('#next-cue h3')?.textContent]).catch(()=>null));await snap('failed-'+name).catch(()=>{});}
  }
  log('errors and outside requests',violations);
  if(violations.length||failures.length)process.exitCode=1;
 } finally {
   if(browser)await browser.close();send.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
