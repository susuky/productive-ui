const fs=require('fs'), {chromium}=require('playwright'), http=require('http'), path=require('path');
module.exports=async fn=>{
const s=http.createServer((req,res)=>{const file=path.resolve('site', decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice('/g24/'.length)||'index.html');if(!file.startsWith(path.resolve('site')+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':({'.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.html':'text/html','.dot':'text/plain'})[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)});
await new Promise(r=>s.listen(0,'127.0.0.1',r));let origin='http://127.0.0.1:'+s.address().port, url=origin+'/g24/';
let b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
let page=async w=>{let context=await b.newContext({viewport:{width:w,height:w===1440?900:w===390?640:480},deviceScaleFactor:1,locale:'en-US',hasTouch:w<500,isMobile:w<500});let p=await context.newPage();p.setDefaultTimeout(3500);p.on('pageerror',e=>console.log('Page error',e.message));await p.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());return p};
try {await fn(page,url)}finally {await b.close();s.close()}
}
