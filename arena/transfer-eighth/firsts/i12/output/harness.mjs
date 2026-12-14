import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname, resolve} from "node:path";
export const fixtures = path => resolve("input/fixtures/workshop."+path);
export const dims=[[1440,900],[390,640],[320,480]];
export const run = async (task,folder='site')=>{
 const server = createServer(async(req,res)=>{
  let path=new URL(req.url,"http://localhost").pathname;
  if (!path.startsWith("/sqlime/")) return res.writeHead(404).end();
  if (path.endsWith("/"))path+="index.html";
  try{
   const buf=await readFile(folder+'/'+path.slice(8));
   const type={".css":"text/css",".html":"text/html",".wasm":"application/wasm",".js":"text/javascript",".png":"image/png",".svg":"image/svg+xml"}[extname(path)]||'application/octet-stream';
   res.writeHead(200, {'content-type':type});res.end(buf)
  }catch{res.writeHead(404).end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const url=origin+'/sqlime/';
 const browser=await chromium.launch();
 try{
  async function open([width,height],path=''){
   const phone=width<600, context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone,locale:'en-US',acceptDownloads:true});
   await context.route("**/*",r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   const p=await context.newPage();
   p.on('pageerror',e=>console.log('Page error',e.message));
   p.setDefaultTimeout(3800);
   await p.goto(url+path);
   if(!path.startsWith("test/"))await p.waitForSelector("#db-name.ready");
   console.log("Viewport",await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,visualViewport.scale]));
   return p
  }
  await task(open,url,browser);
 }finally{await browser.close();server.close()}
}
export async function shot(p,name){
 await p.waitForTimeout(140);await p.screenshot({path:'output/'+name+'.png'})
}
