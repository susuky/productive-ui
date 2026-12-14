const fs = require('node:fs'), http = require('node:http'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const api=fs.readFileSync('input/inputs/api.txt','utf8');
const types={js:'text/javascript',css:'text/css',woff2:'font/woff2',html:'text/html',png:'image/png',svg:'image/svg+xml'};
async function run(check) {
  const server=http.createServer((req,res)=>{
    let name=req.url.replace(/^\/diagram\//,'')||'index.html';
    if(name.includes('..')||name.startsWith('/')) return res.writeHead(404).end();
    fs.readFile('site/'+name,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':types[name.split('.').pop()]}).end(data));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    console.log(new Date(),process.version,require('playwright/package.json').version,browser.version());
    for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
      let mobile=width<500;
      const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
      await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
      const p=await context.newPage();
      const log=(...msg)=>console.log(width,...msg);
      p.on('pageerror',e=>{log('error',e);process.exitCode=1});
      p.on('console',e=>{if(e.type()==='error') log('console error',e.text())});
      p.setDefaultTimeout(3700);
      const go=async (loc)=>{ if(mobile) {await loc.tap(); await p.waitForTimeout(120)} else await loc.click() };
      const id=name=>p.getByTestId(name);
      const btn=name=>p.getByRole('button',{name});
      const metrics=()=>p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
      const shot=name=>p.screenshot({path:'output/'+name+'-'+width+'.png'});
      const committed=()=>p.evaluate(()=>window.__asciiflow__.getCommittedText());
      const paste=async text=>{
        await p.evaluate(s=>navigator.clipboard.writeText(s),text);
        await p.keyboard.press('Control+v');
      }
      const drag=async(x,y,x2,y2)=>{
        if(!mobile){
          await p.mouse.move(x,y); await p.mouse.down(); await p.mouse.move(x2,y2,{steps:12}); await p.mouse.up();
        } else {
          const touch=await context.newCDPSession(p);
          const send=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
          await send('touchStart',x,y);
          for(let i=1;i<=8;i++) await send('touchMove',x+(x2-x)*i/8,y+(y2-y)*i/8);
          await send('touchEnd'); await touch.detach(); await p.waitForTimeout(800);
        }
      }
      try{
        await p.goto(origin+'/diagram/');
        await p.locator('#ascii-canvas').waitFor();
        log('initial viewport',await metrics(), 'cells',await p.evaluate(()=>window.__asciiflow__.getCellSize()));
        await p.locator('#logo-interstitial').waitFor({state:'hidden',timeout:5000});
        await check({p,width,height,log,go,id,btn,metrics,shot,committed,paste,drag,mobile,api,assert,context});
      }catch(e){
        log('FAIL',e); process.exitCode=1; await shot('failure-'+Date.now());
      }finally{await context.close()}
    }
  }finally{
    await browser?.close(); server.close();
  }
}
module.exports=run;
