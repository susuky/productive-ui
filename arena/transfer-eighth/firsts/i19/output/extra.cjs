const {chromium}=require('playwright');
const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const original=JSON.parse(fs.readFileSync('input/show.json'));
const root='./site/';
const files=fs.readdirSync(root);
const server=http.createServer((req,res)=>{
  const name=req.url.split('?')[0].split('/').at(-1)||'index.html';
  if(!files.includes(name)){res.writeHead(404);return res.end()}
  const type={js:'text/javascript',html:'text/html',json:'application/json',svg:'image/svg+xml',css:'text/css'}[name.split('.').at(-1)];
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});
  res.end(fs.readFileSync(root+name));
});
const errors=[];
const screens=[[1440,900],[390,640],[320,480]];
let browser,origin,active;
const prefix=process.argv[2]||'trial';
fs.mkdirSync('output/'+prefix,{recursive:true});
const path=name=>'output/'+prefix+'/'+name;
const shot=async (p,name)=>p.screenshot({path:path(name+'.png')});
async function contextFor(width,height){
  const touch=width<800;
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:touch,hasTouch:touch,acceptDownloads:true});
  await ctx.route('**/*',route=>{
    if(new URL(route.request().url()).origin===origin) return route.continue();
    errors.push('Blocked remote request '+route.request().url());return route.abort();
  });
  return ctx;
}
async function openPage(ctx){
  const p=await ctx.newPage();
  active=p;
  p.setDefaultTimeout(3200);
  p.on('pageerror', e=>errors.push(String(e)));
  p.on('console', m=>{if(m.type()==='error')errors.push(m.text())});
  await p.goto(origin+'/rehearsal/desk/index.html');
  await p.waitForSelector('#active h2');
  return p;
}
async function runner(test) {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  origin='http://127.0.0.1:'+server.address().port;
  try {
    browser=await chromium.launch({args:['--disable-gpu','--disable-background-networking']});
    console.log('Start',new Date().toISOString(),browser.version(),origin);
    await test();
    assert.deepEqual(errors,[]);
    console.log('PASS. No external requests, console or page errors.');
  } catch(e) {
    console.log(errors,e);
    if(active && !active.isClosed()) await shot(active,'failure');
    process.exitCode=1;
  } finally {
    if(browser) await browser.close();
    await new Promise(resolve=>server.close(resolve));
    console.log('Closed',new Date().toISOString());
  }
}
const measure=p=>p.evaluate(()=>({
  css:[innerWidth,innerHeight],dpr:devicePixelRatio,touch:navigator.maxTouchPoints,
  page:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
  details: [document.querySelector('#details').clientHeight,document.querySelector('#details').scrollHeight],
  visibleOverflow:[...document.querySelectorAll('body,main,section,header,div,button,dialog')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth])
}));
runner(async()=>{
  for(const [w,h] of screens) {
    const ctx=await contextFor(w,h);
    const p=await openPage(ctx);
    const tap=async sel=>w<800?p.tap(sel):p.click(sel);
    const id=()=>p.locator('.cue-id').textContent();
    if(w<800) {
      await tap('#switch');
      const session=await ctx.newCDPSession(p);
      const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:105,y}]:[]});
      await touch('touchStart',h-114);
      for(let dy=10;dy<=110;dy+=10){
        await touch('touchMove',h-114-dy);
        await p.waitForTimeout(15);
      }
      await touch('touchEnd');
      await p.waitForTimeout(850);
      const scrolled=await p.locator('#rows').evaluate(el=>el.scrollTop);
      assert(scrolled>0);
      assert.equal(await id(),'C-001');
      await tap('#switch');
      console.log(w,'swipe scroll displacement, px',scrolled);
    }
    await tap('#edit-next');
    await tap('#note');
    await p.keyboard.press('Control+a');
    await p.keyboard.type('GO go / g');
    await p.keyboard.press('Enter');
    await p.keyboard.insertText('Three \"cues\" dropped, hold here.\n'.repeat(8));
    await tap('#after');
    await tap('.dialog-actions .primary');
    assert.equal(await id(),'C-001');
    assert.equal(await p.locator('.preview .cue-label').first().textContent(),'LX 2');
    assert(await p.locator('#go').evaluate(el=>!!document.elementFromPoint(el.getBoundingClientRect().x+5,el.getBoundingClientRect().y+22)?.closest('#go')));
    assert.deepEqual((await measure(p)).page,[w,h]);
    await tap('#go');
    assert.equal(await id(),'C-003');
    await tap('#undo');
    assert.equal(await id(),'C-001');
    await tap('#undo');
    assert.equal(await id(),'C-001');
    assert.equal(await p.locator('.note p').textContent(),original.cues[0].note);
    assert.equal(await p.locator('.preview .cue-label').first().textContent(),'SND 1');
    console.log(w,'editing and moving current cue together, long note, GO/Undo and restoring prior note and order passed');
    await ctx.close();
  }
});
