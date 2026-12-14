import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
const types = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.wasm':'application/wasm','.png':'image/png','.svg':'image/svg+xml'};
export default async function run(fn,root='site'){
 const service=createServer(async(req,res)=>{
   let file=decodeURIComponent(req.url.split('?')[0].replace(/^\/play\//,''));
   if(!file||file.endsWith('/'))file+='index.html';
   try{
     if(!resolve(root,file).startsWith(resolve(root)+'/')) throw Error();
     const bytes=await readFile(resolve(root,file));
     res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});
     res.end(bytes);
   }catch{res.writeHead(404).end()}
 });
 await new Promise(r=>service.listen(0,'127.0.0.1',r));
 let browser;
 try{
 const origin='http://127.0.0.1:'+service.address().port;
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 const create=async(width=1440)=>{
   const phone=width<500;
   const ctx=await browser.newContext({viewport:{width,height:phone?(width===320?480:640):900},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone});
   await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():(console.log('BLOCKED',route.request().url()),route.abort()));
   ctx.on('weberror',e=>console.log('PAGE ERROR',String(e.error())));
   const p=await ctx.newPage();
   p.setDefaultTimeout(4000);
   return p;
 };
 await fn(create,origin+'/play/');
 }finally{await browser?.close();service.closeAllConnections();service.close()}
}
