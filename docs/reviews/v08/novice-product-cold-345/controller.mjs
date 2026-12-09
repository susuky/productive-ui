import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
const ROOT='/home/nvidia/ping/productive-ui';
const DOC=ROOT+'/docs/reviews/v08/novice-product-cold-345';
const EV=ROOT+'/evidence/v08/novice-product-cold-345';
const PRIV=ROOT+'/.artifacts/novice-product-cold-345';
const CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const contexts={};
const pages={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const write=(name,value)=>fs.writeFileSync(path.join(EV,name),typeof value==='string'?value:JSON.stringify(value,null,2));
async function launch(name, viewport, mobile=false, offline=false) {
  const extension=DOC+'/zoom-extension';
  const context=await chromium.launchPersistentContext(PRIV+'/profile-'+name,{executablePath:CHROME,headless:true,viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true,offline,args:['--no-sandbox','--disable-dev-shm-usage','--disable-extensions-except='+extension,'--load-extension='+extension]});
  contexts[name]=context;
  const page=context.pages()[0]||await context.newPage();pages[name]=page;
  page.on('console',msg=>fs.appendFileSync(EV+'/console.jsonl',JSON.stringify({name,time:new Date().toISOString(),type:msg.type(),text:msg.text()})+'\n'));
  page.on('pageerror',error=>fs.appendFileSync(EV+'/console.jsonl',JSON.stringify({name,time:new Date().toISOString(),type:'pageerror',text:String(error)})+'\n'));
  page.on('requestfailed',r=>fs.appendFileSync(EV+'/network-failures.jsonl',JSON.stringify({name,time:new Date().toISOString(),url:r.url(),failure:r.failure()})+'\n'));
  await context.tracing.start({screenshots:true,snapshots:true,sources:true});
  return page;
}
async function capture(page,name) {
  await page.screenshot({path:EV+'/'+name+'.png',fullPage:true});
  const data=await page.evaluate(()=>({url:location.href,title:document.title,text:document.body.innerText,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport?.scale,root: getComputedStyle(document.documentElement).fontSize},scroll:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},active:{tag:document.activeElement?.tagName,text:document.activeElement?.textContent,value:document.activeElement?.value},controls:[...document.querySelectorAll('input,textarea,select,button,a')].map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {tag:el.tagName,type:el.type,id:el.id,name:el.name,text:el.innerText,value:el.value,placeholder:el.placeholder,ariaLabel:el.getAttribute('aria-label'),title:el.title,rect:{x:r.x,y:r.y,width:r.width,height:r.height},fontSize:s.fontSize,lineHeight:s.lineHeight,display:s.display,visibility:s.visibility}})}));
  write(name+'.json',data);return data;
}
async function close(name) {
  if(!contexts[name]) return;
  try { await contexts[name].tracing.stop({path:PRIV+'/'+name+'-'+Date.now()+'-trace.zip'}); } catch {}
  try { await contexts[name].close(); } catch {} delete contexts[name];delete pages[name];
}
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const server=http.createServer(async(req,res)=>{
 if(req.method!=='POST'){res.writeHead(200);res.end('review controller 345');return}
 let body='';for await(const chunk of req)body+=chunk;
 let data;try{data=JSON.parse(body)}catch(e){res.writeHead(400);res.end(String(e));return}
 fs.appendFileSync(EV+'/actions.jsonl',JSON.stringify({time:new Date().toISOString(),...data})+'\n');
 try {const f=new AsyncFunction('contexts','pages','launch','capture','close','write','sleep','fs','path','DOC','EV','PRIV',data.code);const result=await f(contexts,pages,launch,capture,close,write,sleep,fs,path,DOC,EV,PRIV);
 const payload={ok:true,result:result??null};fs.appendFileSync(EV+'/results.jsonl',JSON.stringify({id:data.id,...payload})+'\n');res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(payload));
 }catch(e){const payload={ok:false,error:String(e),stack:e.stack};fs.appendFileSync(EV+'/results.jsonl',JSON.stringify({id:data.id,...payload})+'\n');res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(payload));}
});
server.listen(26769,'127.0.0.1',()=>console.log('controller 345 listening 26769'));
async function shutdown(){for(const name of Object.keys(contexts)) await close(name);server.close(()=>process.exit(0));}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);

import readline from 'node:readline';
const lineInput=readline.createInterface({input:process.stdin});
let queue=Promise.resolve();
lineInput.on('line',line=>{queue=queue.then(async()=>{
 let data;try{data=JSON.parse(line)}catch(e){console.log(JSON.stringify({ok:false,error:String(e)}));return}
 fs.appendFileSync(EV+'/actions.jsonl',JSON.stringify({time:new Date().toISOString(),...data})+'\n');
 try {
 const f=new AsyncFunction('contexts','pages','launch','capture','close','write','sleep','fs','path','DOC','EV','PRIV',data.code);
 const result=await f(contexts,pages,launch,capture,close,write,sleep,fs,path,DOC,EV,PRIV);
 const payload={id:data.id,ok:true,result:result??null};
 fs.appendFileSync(EV+'/results.jsonl',JSON.stringify(payload)+'\n');console.log(JSON.stringify(payload));
 }catch(e){const payload={id:data.id,ok:false,error:String(e),stack:e.stack};fs.appendFileSync(EV+'/results.jsonl',JSON.stringify(payload)+'\n');console.log(JSON.stringify(payload));}
});});
