const path = require('node:path'), fs=require('node:fs'), http=require('node:http');
const {chromium}=require("playwright");
const assert=require('node:assert/strict');
const sizes=[[320,480],[390,640],[1440,900]];
async function run(test,dimensions=sizes){
 const server=http.createServer((req,res)=>{
  const name=req.url.split('/').at(-1)||'index.html';
  if(!/^[a-z]+\.(js|css|html)$/.test(name))return res.writeHead(404).end();
  const type={js:'application/javascript',html:'text/html',css:'text/css'}[name.split('.').at(-1)];
  res.writeHead(200,{'Content-Type':type+'; charset=UTF-8'});res.end(fs.readFileSync('site/'+name))
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({args:['--disable-gpu']});
  for (const [width,height] of dimensions){
   const phone=width<700, base='http://127.0.0.1:'+server.address().port+'/';
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:phone,hasTouch:phone});
   const page=await context.newPage();
   page.setDefaultTimeout(3500);
   page.on('pageerror',error=>console.error('Page error',error));
   const loc=q=>page.locator(q), tap=async q=>{let el=typeof q==='string'?loc(q):q; if(phone)await el.tap();else await el.press('Enter')};
   const shot=async name=>page.screenshot({path:'output/'+name+'-'+width+'.png'});
   await page.goto(base+'northbank/loans/');
   console.log(new Date().toISOString(),width,height);
   try{await test({page,base,context,loc,phone,width,height,shot,tap,assert});}catch(e){await shot('error-'+Date.now());console.error(e);process.exitCode=1;}
   await context.close();
  }
 }finally{await browser?.close();server.close()}
}
module.exports={run,sizes};
