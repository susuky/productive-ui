import http from "node:http";
import { readFileSync as read } from "node:fs";
import { chromium } from "playwright";
import path from "node:path";
export const announcement = read("input/announcement.md","utf8");
export const draft = announcement.replace("North Quay release","North Quay update").replace("Friday","Saturday").replace("west door","west gate").replace("list.  ","list. ").replace("handoff.","handoff. 📣 海邊");
export async function run(work, folder="site") {
 const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".woff2":"font/woff2",".png":"image/png"};
 const server=http.createServer((req,res)=>{
  const name=decodeURI(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/work\/notes\//,"");
  try {
    if(name.startsWith("/") || name.includes("..")) throw Error();
    const data=read(path.join(folder,name));res.writeHead(200,{"Content-Type":mime[path.extname(name)]||"text/plain"});res.end(data);
  }catch{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+"/work/notes/index.html";
 const browser=await chromium.launch({executablePath:"/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",headless:true,args:["--disable-gpu"]});
 const failures=[], remote=new Set();
 async function tab(width=1280,height=760,context=null){
    const ctx=context||await browser.newContext({viewport:{width,height},hasTouch:width<600,isMobile:width<600,acceptDownloads:true});
    const page=await ctx.newPage();
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,async r=>{remote.add(r.request().url());await r.abort()});
    page.setDefaultTimeout(3600);
    page.on("pageerror",e=>failures.push(e.message));
    await page.goto(url); await page.evaluate(()=>document.fonts.ready);
    return page;
 }
 try{await work(tab,url,failures);console.log({failures,remote:[...remote]})}
 finally{await browser.close();server.close()}
}
