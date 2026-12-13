const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
async function run(fn,root='site'){
  let browser;
  const base='/local/prints/';
  const server=http.createServer((req,res)=>{
    const name=req.url.split('?')[0].slice(base.length)||'index.html';
    if(!req.url.startsWith(base)||!/^[-A-Za-z0-9.]+$/.test(name)||!fs.existsSync(root+'/'+name)){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'})[name.split('.').pop()]);
    res.setHeader('Cache-Control','no-store');
    res.end(fs.readFileSync(root+'/'+name));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const url=origin+base;
  try {
   browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
   async function fresh(width,height){
    const c=await browser.newContext({isMobile:width<700,hasTouch:width<700,viewport:{width,height},deviceScaleFactor:1,locale:'en-US',acceptDownloads:true});
    const page=await c.newPage();page.setDefaultTimeout(3500);
    page.on('pageerror',err=>console.log('ERROR',String(err)));
    await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    await page.goto(url);await page.waitForSelector('#paper [data-id]');return page;
   }
   await fn(fresh,dir=>root=dir,url);
  } finally {await browser?.close();server.close()}
}
module.exports=run;
