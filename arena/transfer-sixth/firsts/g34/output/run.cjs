const fs=require('node:fs');
const http=require('node:http');
const {chromium}=require('playwright');
const path=require('node:path');
const sizes=[[1440,900],[390,640],[320,480]];
const app=http.createServer((req,res)=>{
 const name=req.url.split('/sample/')[1]||'index.html';
 if(!/^[\w/.\-]+$/.test(name)||name.includes('..')){res.writeHead(404).end();return;}
 const types={html:'text/html',js:'application/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',csv:'text/csv'};
 try{const content=fs.readFileSync('site/'+name);res.setHeader('Content-Type',types[path.extname(name).slice(1)]+'; charset=utf-8');res.end(content)}catch{res.writeHead(404).end()}
});
module.exports=job=>app.listen(0,'127.0.0.1',async()=>{
 let b;
 const origin='http://127.0.0.1:'+app.address().port;
 try{
 b=await chromium.launch({args:['--disable-gpu']});
 async function create([width,height]) {
   const ctx=await b.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500});
   const page=await ctx.newPage();page.setDefaultTimeout(2800);
   await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   page.on('pageerror',e=>console.error('page error',e));
   page.on('console',msg=>{if(msg.type()==='error')console.error('console',msg.text())});
   await page.goto(origin+'/sample/index.html');await page.locator('.lane').first().waitFor();
   console.log('actual',await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints,document.documentElement.scrollWidth]));
   return page;
 }
 await job({create,sizes,origin,b});
 }catch(e){console.error(e);process.exitCode=1}
 finally{await b?.close();app.close()}
});
