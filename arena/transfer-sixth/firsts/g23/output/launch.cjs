const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site');
module.exports=async function run(check) {
 const server=http.createServer((req,res)=>{
  const file=req.url.split('/').pop()||'index.html';
  if(!['app.js','index.html','style.css','sample.json','LICENSE','README.md'].includes(file)){res.writeHead(404).end();return}
  const mime={js:'application/javascript',html:'text/html',css:'text/css',json:'application/json'};
  res.writeHead(200,{'Content-Type':(mime[file.split('.').pop()]||'text/plain')+'; charset=utf-8'});
  res.end(fs.readFileSync(path.join(root,file)));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 const base='http://127.0.0.1:'+server.address().port;
 const url=base+'/products/paperform/';
 try {
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
  async function open(width,height,initial){
   const mobile=width<800;
   const context=await browser.newContext({locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,viewport:{width,height}});
   const page=await context.newPage();
   page.setDefaultTimeout(4000);
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
   page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text())});
   await page.route('**/*',route=>{
    const u=route.request().url();
    if (u.startsWith(base+'/')||u.startsWith('blob:'))return route.continue();
    errors.push(u);return route.abort();
   });
   if (initial) await page.addInitScript(data=>{if(!localStorage.getItem('paperform:'+location.pathname))localStorage.setItem('paperform:'+location.pathname, JSON.stringify(data))},initial);
   await page.goto(url);
   await page.waitForSelector('#paper [data-id]');
   await page.waitForTimeout(100);
   return {page,context,mobile,errors};
  }
  await check(open,url);
 } finally {
   if (browser) await browser.close();
   server.closeAllConnections();
   await new Promise(r=>server.close(r));
 }
}
