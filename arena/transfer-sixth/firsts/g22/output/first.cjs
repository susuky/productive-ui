const { chromium }=require('playwright');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const server=http.createServer((req,res)=>{
  const f=path.basename(req.url)||'index.html',file=path.join('site',f);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()) {res.writeHead(404);return res.end();}
  res.setHeader('Content-Type',{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'text/plain');
  res.end(fs.readFileSync(file));
});
server.listen(0,'127.0.0.1',async()=>{
 const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--use-mock-keychain','--password-store=basic']});
 await Promise.allSettled([[1440,900],[390,640],[320,480]].map(async ([width,height])=>{
  const phone=width!==1440;
  const make=async()=>{
    const ctx=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true});
    await ctx.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
    const p=await ctx.newPage();
    p.on('pageerror',e=>console.error(width,e));
    p.setDefaultTimeout(3500);
    await p.goto(base+'/local/index.html');await p.waitForSelector('.heat');
    await p.evaluate(()=>document.fonts.ready);
    return p;
  };
  let p=await make();
  const log=(...args)=>console.log(width,...args);
  const snap=async name=>p.screenshot({path:'output/'+width+'-'+name+'.png'});
  const viewport=()=>p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth,navigator.language,navigator.maxTouchPoints]);
  log('viewport',await viewport());
  const activate=async sel=>{
    const loc=p.locator(sel).first();
    if(phone) return loc.tap();
    await loc.waitFor();
    for(let i=0;i<60;i++){
      if(await loc.evaluate(e=>document.activeElement===e))return p.keyboard.press('Enter');
      await p.keyboard.press('Tab');
    }
    throw Error('Unreachable '+sel);
  };
  const wait=()=>p.waitForTimeout(210);
  await snap('initial');
  assert.deepEqual((await viewport()).slice(0,4),[width,height,1,width]);
  await activate('[data-edit="E50-S007"]');await wait();await snap('edit');
  await activate('[data-close]');await activate('[data-move="E50-S001"]');await wait();await snap('move');
 })).then(rr=>rr.forEach((r,i)=>{if(r.status==='rejected'){console.error(i,r.reason);process.exitCode=1}}));
 }finally{await browser?.close();server.close()}
});

