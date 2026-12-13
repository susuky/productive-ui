const http=require('node:http'), fs=require('node:fs'), {chromium}=require('playwright'),assert=require('node:assert/strict');
module.exports=async function run(fn){
 const server=http.createServer((req,res)=>{
   const resource=req.url.slice('/meet/'.length)||'index.html';
   const mime={css:'text/css',js:'text/javascript',svg:'image/svg+xml',html:'text/html',csv:'text/csv',json:'application/json'};
   fs.readFile('site/'+resource,(err,data)=>{res.writeHead(err?404:200,{'Content-type':mime[resource.split('.').pop()]||'text/plain'});res.end(data)});
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 const errors=[];
 try {
  await fn(async(width,height)=>{
   const mobile=width<600;
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
   await context.route('**/*',r=>{ if(r.request().url().startsWith(origin+'/'))return r.continue();errors.push(r.request().url());return r.abort() });
   const p=await context.newPage();
   p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
   p.setDefaultTimeout(3400);
   await p.goto(origin+'/meet/');
   await p.waitForSelector('.race-row');
   const size=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]);
   console.log('CSS size and scroll width',size);
   assert.deepEqual(size,[width,height,width]);
   return p;
  });
  assert.deepEqual(errors,[]);
 } finally {await browser.close();server.closeAllConnections();server.close();}
};
