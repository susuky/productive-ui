const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const {chromium}=require('playwright'), assert=require('node:assert/strict');
module.exports=async function run(fn){
 let root="site", browser, page, context;
 const server=http.createServer((req,res)=>{
   const item=path.basename(req.url.endsWith('/')?'index.html':req.url);
   const file=path.join(root,item);
   if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({'js':'text/javascript','html':'text/html','css':'text/css','svg':'image/svg+xml'})[item.split('.').pop()]+';charset=utf-8');
   res.setHeader('Cache-Control','no-store');fs.createReadStream(file).pipe(res);
 });
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port,url=origin+'/northbank/desk/';
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  async function open(width=1440,home='index.html'){
   context=await browser.newContext({viewport:{width,height:({1440:900,390:640,320:480})[width]},isMobile:width<400,hasTouch:width<400,deviceScaleFactor:1,locale:'en-US'});
   await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   page=await context.newPage();page.setDefaultTimeout(3200);
   page.on('pageerror',e=>console.error('PAGE ERROR:',e));
   await page.goto(url+home);
   console.log(await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,location.pathname]));
   return page
  }
  await fn({open,browser,url,assert,root:r=>root=r, snap:name=>page.screenshot({path:'output/'+name+'.png'}),data:()=>page.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)))});
 }catch(e){
  if(page&&!page.isClosed())await page.screenshot({path:'output/error-'+Date.now()+'.png'}).catch(()=>{});
  console.error(e);process.exitCode=1;
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
};
