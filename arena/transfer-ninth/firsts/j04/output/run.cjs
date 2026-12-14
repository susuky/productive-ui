const {chromium}=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const sizes=[[1440,900],[390,640],[320,480]];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.json':'application/json','.csv':'text/csv','.svg':'image/svg+xml'};
const out=__dirname;
const server=http.createServer((req,res)=>{
 const filename=path.basename(req.url)||'index.html';
 const route=req.url.replace(/^\/desk\//,'')||'index.html';
 if(!req.url.startsWith('/desk/')||route.includes('..'))return res.writeHead(404).end();
 const data=fs.readFileSync('site/'+route);
 res.writeHead(200,{'Content-Type':types[path.extname(filename)]||'text/html'});
 res.end(data);
});
module.exports=async function run(test){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--use-mock-keychain','--password-store=basic']});
 console.log(browser.version(), process.version, require('playwright/package.json').version);
 const errors=[];
 try{
   for (const [width,height] of sizes){
    const phone=width<600;
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:phone,hasTouch:phone,serviceWorkers:'block'});
    await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    const p=await context.newPage();p.setDefaultTimeout(3400);
    p.on('pageerror',e=>{console.error(e);errors.push(e)});
    p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}});
    await p.goto(origin+'/desk/');
    await p.evaluate(()=>document.fonts.ready);
    console.log('CSS viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,visualViewport.width,visualViewport.height]));
    const shot=async name=>p.screenshot({path:out+'/'+width+'-'+name+'.png',animations:'disabled'});
    const touch=async s=>phone?p.locator(s).tap():p.locator(s).click();
    const fit=async label=>{
      const state=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('dialog[open]')].flatMap(d=>[d.clientWidth,d.scrollWidth])]);
      console.log(label,state);
      for(let i=0;i<state.length;i+=2)assert.equal(state[i],state[i+1]);
    };
    try{await test({p,context,width,height,phone,shot,touch,fit,assert,fs,out});}
    catch(e){await shot('failure-'+Date.now());console.error(e);errors.push(String(e));}
    finally{await context.close();}
   }
   assert.equal(errors.length,0);
 }finally{await browser.close();await new Promise(r=>server.close(r));}
}
