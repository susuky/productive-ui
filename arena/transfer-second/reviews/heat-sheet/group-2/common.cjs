const fs=require('node:fs'),p=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=p.resolve(__dirname,'../..'),dir=process.env.REVIEW_OUT||__dirname,qs=['Q18','Q35','Q09','Q14'],dims=[[1440,900],[390,844],[320,568],[390,640],[320,480]];
const write=(f,d)=>fs.writeFileSync(p.join(dir,f),typeof d==='string'?d:JSON.stringify(d,null,2)+'\n');
const path=(f)=>p.join(dir,f);
const settle=async page=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(400)};
const shot=async(page,f)=>{await settle(page);await page.screenshot({path:path(f),animations:'disabled'})};
const serve=async cb=>{
 const server=http.createServer((req,res)=>{
 const f=p.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname))
 try{if(!qs.some(q=>f.startsWith(p.join(root,q)+'/')))throw Error();const data=fs.readFileSync(f);res.setHeader('Content-Type',({html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',mjs:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2'})[p.extname(f).slice(1)]||'application/octet-stream');res.end(data)}catch{res.writeHead(404).end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{const chrome=process.env.CHROME||['/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));browser=await chromium.launch({executablePath:chrome,args:['--disable-gpu']});const url=q=>'http://127.0.0.1:'+server.address().port+'/'+q+'/index.html';
 const open=async(q,[width,height],ctx)=>{const context=ctx||await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,acceptDownloads:true});const page=await context.newPage();page.setDefaultTimeout(2400);await page.goto(url(q));await settle(page);return page};
 await cb(open,browser)}finally{await browser?.close();server.closeAllConnections();server.close()}
};
const ui=async page=>page.locator('body').ariaSnapshot();
module.exports={fs,p,root,dir,qs,dims,write,path,settle,shot,serve,ui};
