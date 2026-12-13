import {createServer} from "node:http";
import fs from "node:fs";
import path from "node:path";
import {chromium} from "playwright";
export const sample=JSON.parse(fs.readFileSync('input/samples/round.json','utf8'));
export const shot=(page,id)=>page.screenshot({path:"output/"+id+".png"});
export async function check(fn){
 const server=createServer((req,res)=>{
  const requested=decodeURI(req.url.split('?')[0]);
  const relative=requested.slice('/station/venue/'.length)||'index.html';
  const file='site/'+relative;
  if (!requested.startsWith('/station/venue/')||relative.includes('..')||!fs.existsSync(file)) {res.writeHead(404);res.end();return;}
  res.setHeader("Content-Type",({"svg":"image/svg+xml","js":"text/javascript","css":"text/css","html":"text/html","png":"image/png","json":"application/json"})[path.extname(file).slice(1)]||"text/plain");
  fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try {
   browser=await chromium.launch({headless:true});
   const url='http://127.0.0.1:'+server.address().port+'/station/venue/';
   const ctx=await browser.newContext({viewport:{width:1360,height:800},locale:"zh-TW"});const page=await ctx.newPage();
   page.setDefaultTimeout(3000);
   page.on('pageerror',e=>console.log('ERROR',String(e)));
   await page.goto(url);
   await fn({browser,page,url});
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
