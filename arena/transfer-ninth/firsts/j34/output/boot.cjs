const {chromium}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const mime={js:'text/javascript',json:'application/json',html:'text/html',css:'text/css',csv:'text/csv'};
const server=http.createServer((req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname;
  const file='site/'+(path.slice('/weaver/'.length)||'index.html');
  if(!path.startsWith('/weaver/')||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'content-type':mime[file.split('.').pop()]+'; charset=utf-8'});res.end(fs.readFileSync(file));
});
(async()=>{
  const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
  try{
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const origin='http://127.0.0.1:'+server.address().port;
    const run=require('./'+process.argv[2]+'.cjs');
    for(const [width,height] of [[1440,900],[390,640],[320,480]]) {
      let page;
      try {
        const mobile=width<500;
        const context=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
        await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
        page=await context.newPage();
        page.setDefaultTimeout(3500);
        page.on('pageerror',e=>{console.error('pageerror',e);process.exitCode=1;});
        page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text())});
        await page.goto(origin+'/weaver/');await page.waitForTimeout(150);
        console.log('CSS',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]));
        const shot=async label=>page.screenshot({path:'output/'+process.argv[2]+'-'+width+'-'+label+'.png'});
        const hit=async sel=>page.locator(sel)[mobile?'tap':'click']();
        await run({page,mobile,width,shot,hit,assert,context,fs});
        console.log('OK',width);
        await context.close();
      }catch(e){
        console.error(e.message,e.stack?.split('\n').filter(l=>l.includes('output/')).join('\n'));process.exitCode=1;
        await page?.screenshot({path:'output/'+process.argv[2]+'-'+width+'-failure.png'});
      }
    }
  }finally{await browser.close();server.close();}
})();
