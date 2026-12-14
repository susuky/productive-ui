const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs");
const assert=require('node:assert/strict');
const types={wav:'audio/wav',json:'application/json',css:'text/css',html:'text/html',js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2'};
const server=http.createServer((req,res)=>{
 let name=req.url.split('?')[0].replace(/^\/tools\/regions\//,'')||'index.html';
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync('site/'+name)){res.writeHead(404);return res.end()}
 const data=fs.readFileSync('site/'+name),range=/bytes=(\d+)-(\d*)/.exec(req.headers.range);
 res.setHeader('Content-Type',types[name.split('.').pop()]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');
 if(range){let start=+range[1],end=+range[2]||data.length-1;res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+data.length,'Content-Length':end-start+1});return res.end(data.slice(start,end+1))}
 res.setHeader('Content-Length',data.length);res.end(data)
});
module.exports=async function(run){
 let browser;
 try{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 async function start(width=1440,height=900,local){
  const context=await browser.newContext({locale:"en-US",viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,storageState:local?{cookies:[],origins:[{origin,localStorage:local}]}:undefined});
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const p=await context.newPage(); p.setDefaultTimeout(4000); p.on('pageerror',e=>console.error(e));
  await p.goto(origin+'/tools/regions/');await p.locator('article').first().waitFor();
  const actual=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,navigator.maxTouchPoints,devicePixelRatio,navigator.language]);console.log('viewport',actual);
  return p
 }
 await run({start,fs,assert,browser,origin})
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
}
