const { chromium }=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
module.exports = async function run(test) {
 const server=http.createServer((req,res)=>{
   const file=new URL(req.url,'http://127.0.0.1').pathname.slice('/weaving/test/'.length)||'index.html';
   const type={html:'text/html',css:'text/css',js:'text/javascript',csv:'text/csv',json:'application/json'}[file.split('.').pop()];
   fs.readFile(path.join('site',file),(e,buf)=>{res.writeHead(e?404:200,{'Content-Type':(type||'text/plain')+';charset=utf-8'});res.end(e?'missing':buf)});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const errors=[];
 let browser;
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
 for(const [width,height] of [[1440,900],[390,640],[320,480]]){
   const phone=width<1000;
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone,locale:'en-US',serviceWorkers:'block'});
   await context.route('**/*',async route=>{
     const url=route.request().url();
     if(new URL(url).origin!==origin){errors.push('outside: '+url);return route.abort()}
     await route.continue();
   });
   const page=await context.newPage();
   page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
   page.setDefaultTimeout(3200);
   await page.goto(origin+'/weaving/test/');
   await page.waitForSelector('#rows li');
   console.log({viewport:await page.evaluate(()=>[innerWidth,innerHeight]),document:await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight])});
   const act=async (s)=>page.locator(s)[phone?'tap':'click']();
   try{await test({page,phone,width,height,act,assert,fs});}
   catch(e){console.error(e); process.exitCode=1;await page.screenshot({path:'output/fail-'+width+'-'+Date.now()+'.png'});}
   await context.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await browser?.close(); await new Promise(res=>server.close(res));}
};
