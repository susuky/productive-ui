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
  for(const [w,h] of screens){
    const ctx=await contextFor(w,h),p=await openPage(ctx);
    console.log(await measure(p));
    await shot(p,'desk-'+w);
    if(w<800) {
      await p.tap('#switch');await p.tap('#query');
      await p.keyboard.type('12');
      if(w===320) await shot(p,'sheet-'+w);
      await p.tap('.row[data-index="16"] .choose');
      if(w===390) await shot(p,'next-'+w);
      await p.tap('#edit-next');
      await p.tap('#note');
      if(w===320) await shot(p,'edit-'+w);
      console.log('edit',await measure(p));
    }
    await ctx.close();
  }
});

