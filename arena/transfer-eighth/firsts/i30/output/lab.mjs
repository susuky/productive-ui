import {chromium} from "playwright";
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
export async function lab(work){
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
const server=http.createServer(async(req,res)=>{
 let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);
 if(name.endsWith('/'))name+='index.html';
 try{const data=await fs.readFile(name);res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream'}).end(data)}catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const root='http://127.0.0.1:'+server.address().port+'/';
let b;
try{
 b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 async function make(w,h){
 const c=await b.newContext({viewport:{width:w,height:h},locale:'en-US',deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
 await c.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 const p=await c.newPage();
 p.setDefaultTimeout(3200)
 p.on('pageerror',e=>console.log("JS error",String(e)));
 return {p,c,go:sel=>w<500?p.locator(sel).tap():p.locator(sel).click(),metrics:()=>p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.language,navigator.maxTouchPoints]),snap:n=>p.screenshot({path:'output/'+n+'.png'})}
 }
 await work(root,make)
}finally{await b?.close();server.close()}
}
