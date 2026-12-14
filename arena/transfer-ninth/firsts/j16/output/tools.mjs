import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { chromium } from "playwright";
const host = "127.0.0.1";
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json','.svg':'image/svg+xml','.csv':'text/csv'};
export async function run(fn){
 const srv=http.createServer(async(req,res)=>{
   const rel=decodeURIComponent(req.url.split('?')[0]);
   const file=resolve((rel.endsWith('/') ? rel+'index.html':rel).replace(/^\/warp\//,''));
   if(!file.startsWith(resolve('./site')+'/')){res.writeHead(404).end();return}
   try{const data=await readFile(file);res.writeHead(200,{'Content-Type':(types[extname(file)]||'text/plain')+'; charset=utf-8'}).end(data)}catch{res.writeHead(404).end()}
 });await new Promise(r=>srv.listen(0,host,r));
 const origin='http://'+host+':'+srv.address().port;
 let browser;
 try {
   browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
   const open=async(width,height,start=true)=>{
    const mobile=width<500;
    const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block'});
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    const p=await ctx.newPage();p.setDefaultTimeout(3500);
    p.on('pageerror',error=>console.log('PAGE ERROR',error.message));
    if(start)await p.goto(origin+'/warp/site/');
    console.log('CSS viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));
    return p
   }
   await fn(open,origin+'/warp/site/');
 } finally{await browser?.close();srv.close()}
}
