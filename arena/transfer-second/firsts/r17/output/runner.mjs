import { createServer } from 'node:http';
import fs from 'node:fs';
import { chromium } from 'playwright';
export async function run(callback){
 const server=createServer((req,res)=>{
   const file=req.url.replace(/^\/desk\/meet\//,'')||'index.html';
   const type={'svg':'image/svg+xml','html':'text/html','css':'text/css','js':'text/javascript','csv':'text/csv'}[file.split('.').pop()];
   if(!/^[a-z.]+$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404).end();return}
   res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});
   res.end(fs.readFileSync('site/'+file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
   const url='http://127.0.0.1:'+server.address().port+'/desk/meet/';
   browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']});
   const start=async(width=1280,height=800)=>{
     const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<=390});
     const page=await ctx.newPage();page.setDefaultTimeout(3000);
     page.on('pageerror',e=>{console.error('pageerror',e);process.exitCode=1});
     await page.goto(url);
     return page;
   };
   await callback(start);
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
