const fs = require('node:fs'), http = require('node:http'), path=require('node:path');
const {chromium} = require("playwright");
const types = {html:'text/html',js:'text/javascript',css:'text/css',wasm:'application/wasm',svg:'image/svg+xml',png:'image/png'};
async function host(test,root="site"){
 const server=http.createServer((req,res)=>{
   const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
   if(!pathname.startsWith('/app/')) {res.writeHead(404); res.end(); return;}
   const file=path.join(root,pathname.slice(5)+(pathname.endsWith('/')?'index.html':''));
   if(!fs.existsSync(file)) {res.writeHead(404);res.end();return}
   res.setHeader("Content-Type",types[file.split('.').pop()]||'application/octet-stream');fs.createReadStream(file).pipe(res)
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 let browser;
 try {
 browser=await chromium.launch({args:['--disable-gpu']});
 const url='http://127.0.0.1:'+server.address().port+'/app/';
 async function open(width=1440,height=900,more={}){
 const context=await browser.newContext({locale:"en-US",deviceScaleFactor:1,isMobile:width<640,hasTouch:width<640,viewport:{width,height},...more});
 await context.route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const page=await context.newPage();page.setDefaultTimeout(3500);page.on("pageerror",e=>console.error("pageerror",e.message));return page}
 await test({browser,url,open});
 } finally { if(browser) await browser.close();server.close() }
}
module.exports=host
