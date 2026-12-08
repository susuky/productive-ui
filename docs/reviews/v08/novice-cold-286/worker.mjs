import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import { chromium } from 'playwright';
const root=process.cwd();
const E=path.join(root,'evidence/v08/novice-cold-286');
const A=path.join(root,'.artifacts/novice-cold-286');
let server,chrome,browser,context,page;
const serverLog=fs.openSync(path.join(E,'server.log'),'a');
const chromeLog=fs.openSync(path.join(E,'chrome.log'),'a');
const events=[];
function record(value){fs.appendFileSync(path.join(E,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),...value})+'\n');}
function startServer(){server=spawn(process.execPath,[path.join(A,'frozen-source/server.cjs')],{env:{...process.env,PORT:'25740'},stdio:['ignore',serverLog,serverLog]});record({type:'server-start',pid:server.pid});return server.pid}
async function startChrome(profile='manual'){
 const profilePath=path.join(A,'profile-'+profile); fs.mkdirSync(profilePath,{recursive:true});
 chrome=spawn('/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=25741','--user-data-dir='+profilePath,'about:blank'],{stdio:['ignore',chromeLog,chromeLog]});
 record({type:'chrome-start',pid:chrome.pid,profile});
 for(let i=0;i<100;i++){try{const r=await fetch('http://127.0.0.1:25741/json/version');if(r.ok)break;}catch{} await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.connectOverCDP('http://127.0.0.1:25741');
 context=browser.contexts()[0];page=context.pages()[0]||await context.newPage();
 await page.setViewportSize({width:1440,height:1000});
 const c=await browser.newBrowserCDPSession();
 const downloads=path.join(E,'downloads',profile);fs.mkdirSync(downloads,{recursive:true});
 await c.send('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:downloads,eventsEnabled:true});
 c.on('Browser.downloadWillBegin',x=>{record({type:'download-will-begin',...x});events.push({type:'begin',...x})});
 c.on('Browser.downloadProgress',x=>{if(x.state==='completed'||x.state==='canceled'){record({type:'download-progress',...x});events.push({type:'progress',...x});}});
 return {pid:chrome.pid,profile};
}
async function stopChrome(){
 if(browser){await browser.close();browser=null}
 if(chrome&&!chrome.killed){chrome.kill('SIGTERM');await new Promise(r=>{chrome.once('exit',r);setTimeout(r,1500)})}
 record({type:'chrome-stop',pid:chrome?.pid});
}
async function snap(name,fullPage=true){
 const file=path.join(E,name+'.png');await page.screenshot({path:file,fullPage});
 const body=await page.locator('body').innerText();fs.writeFileSync(path.join(E,name+'.txt'),body);
 record({type:'screenshot',name,url:page.url(),viewport:page.viewportSize()});
 return {file,body};
}
async function ui(){return {url:page.url(),text:await page.locator('body').innerText(),controls:await page.locator('button,input,textarea,select,a').evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height).map(e=>({tag:e.tagName,type:e.type,text:e.innerText||'',aria:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),name:e.name,id:e.id,value:e.value}))) }}
const state=()=>({server:server?.pid,chrome:chrome?.pid,url:page?.url(),events:events.filter(x=>x.type==='progress')});
startServer();await startChrome();
console.log(JSON.stringify({ready:true,...state()}));
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await (const line of rl){
 if(!line.trim())continue;
 try {
  const msg=JSON.parse(line);
  record({type:'command',id:msg.id,code:msg.code});
  if(msg.code==='CLOSE'){
   await stopChrome();if(server&&!server.killed)server.kill('SIGTERM');fs.writeFileSync(path.join(E,'runtime-final.json'),JSON.stringify({closedAt:new Date().toISOString(),server:server?.pid,chrome:chrome?.pid}));
   console.log(JSON.stringify({id:msg.id,closed:true}));rl.close();break;
  }
  const result=await eval('(async()=>{'+msg.code+'})()');
  console.log(JSON.stringify({id:msg.id,ok:true,result}));
 }catch(error){record({type:'command-failure',message:error.message});console.log(JSON.stringify({ok:false,error:error.stack}));}
}
