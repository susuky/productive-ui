import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire('/home/nvidia/ping/productive-ui/package.json');
const {chromium}=require('playwright');
export const ROOT='/home/nvidia/ping/productive-ui';
export const BASE=ROOT+'/.artifacts/ordinary-cold-242';
export const EVIDENCE=ROOT+'/evidence/v08/ordinary-cold-242';
export const apps={
 stillwork:{port:24910,entry:'/demo/?scene=inbox&mode=after'},
 bookshop:{port:24911,entry:'/studies/plain-brief-bookshop/refinement-18/'},
 photography:{port:24912,entry:'/studies/plain-brief-photography/'},
 morrow:{port:24913,entry:'/studies/morrow-press/'},
 frame:{port:24914,entry:'/studies/frame-studio/'}
};
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'};
export async function capture(page,key,phase,extra={}){
 const stem=key+'-'+phase;
 await page.screenshot({path:EVIDENCE+'/'+stem+'.jpg',type:'jpeg',quality:82,fullPage:false});
 const snapshot=await page.locator('body').ariaSnapshot();
 const text=await page.locator('body').innerText();
 const data={time:new Date().toISOString(),url:page.url(),viewport:page.viewportSize(),snapshot,text,...extra};
 fs.writeFileSync(EVIDENCE+'/'+stem+'.json',JSON.stringify(data,null,2));
 console.log(JSON.stringify({capture:stem,url:data.url,...extra,snapshot}));
 return data;
}
export async function withApp(key,action){
 fs.mkdirSync(EVIDENCE,{recursive:true});
 const app=apps[key], docroot=BASE+'/source/docs';
 let context,server;
 const errors=[];
 try{
  server=http.createServer((req,res)=>{
   let p=path.join(docroot,decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
   if(fs.existsSync(p)&&fs.statSync(p).isDirectory()) p=path.join(p,'index.html');
   fs.readFile(p,(err,data)=>{if(err){res.statusCode=404;res.end('Not found');return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(data);});
  });
  await new Promise(resolve=>server.listen(app.port,'127.0.0.1',resolve));
  context=await chromium.launchPersistentContext(BASE+'/profile/'+key,{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:1440,height:960},locale:'zh-TW',acceptDownloads:true});
  const page=context.pages()[0]||await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  page.setDefaultTimeout(6000);
  await page.goto('http://127.0.0.1:'+app.port+app.entry,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  await action(page,context);
 }catch(error){
  console.log(JSON.stringify({app:key,error:String(error),stack:error.stack}));
  if(context&&context.pages()[0]) await capture(context.pages()[0],key,'runner-error',{error:String(error)}).catch(()=>{});
  process.exitCode=1;
 }finally{
  fs.writeFileSync(EVIDENCE+'/'+key+'-pageerrors.json',JSON.stringify(errors,null,2));
  if(context) await context.close();
  if(server) await new Promise(resolve=>server.close(resolve));
 }
}
