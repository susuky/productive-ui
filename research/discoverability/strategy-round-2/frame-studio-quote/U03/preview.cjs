const { chromium } = require('/home/nvidia/ping/productive-ui/node_modules/playwright');
const http = require('node:http'), path = require('node:path'), fs = require('node:fs');
const root = path.resolve('site');
const entry = '/productive-ui/studies/frame-studio/';
const ctype={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2','.md':'text/plain; charset=utf-8'};
module.exports=async function serve(test){
 const server=http.createServer((req,res)=>{
   const uri=new URL(req.url,'http://127.0.0.1').pathname, file=path.resolve(root,'.'+uri+(uri.endsWith('/')?'index.html':''));
   if(!file.startsWith(root+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
   res.writeHead(200,{'content-type':ctype[path.extname(file)]||'text/plain'});fs.createReadStream(file).pipe(res)
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 let browser;
 try {
   browser=await chromium.launch({headless:true,args:['--disable-gpu']});
   await test(browser,'http://127.0.0.1:'+server.address().port+entry);
 }finally{await browser?.close();server.close()}
}
