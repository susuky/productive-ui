import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const root=process.cwd(), ev=path.join(root,'evidence/v08/kanso-cold-371'), own=path.join(root,'.artifacts/kanso-cold-371');
const phase=process.env.REVIEW_PHASE||'main',profile=process.env.REVIEW_PROFILE||'main';
fs.mkdirSync(path.join(ev,'screenshots'),{recursive:true});fs.mkdirSync(path.join(ev,'private'),{recursive:true});
const xvfb=spawn('/usr/bin/Xvfb',[':371','-screen','0','1800x1200x24','-nolisten','tcp'],{stdio:['ignore',fs.openSync(path.join(ev,phase+'-xvfb.log'),'a'),fs.openSync(path.join(ev,phase+'-xvfb.log'),'a')]});
await new Promise(r=>setTimeout(r,500));
const chrome=spawn('/usr/bin/google-chrome',['--remote-debugging-address=127.0.0.1','--remote-debugging-port=27139','--user-data-dir='+path.join(own,'profiles',profile),'--no-first-run','--no-default-browser-check','--no-sandbox','--disable-dev-shm-usage','--window-size=1440,960','--window-position=0,0','about:blank'],{env:{...process.env,DISPLAY:':371'},stdio:['ignore',fs.openSync(path.join(ev,phase+'-chrome.log'),'a'),fs.openSync(path.join(ev,phase+'-chrome.log'),'a')]});
let browser;
for(let i=0;i<40;i++){try{browser=await chromium.connectOverCDP('http://127.0.0.1:27139');break}catch{await new Promise(r=>setTimeout(r,250))}}
if(!browser)throw new Error('Chrome CDP did not start');
const context=browser.contexts()[0];let page=context.pages()[0];
await page.setViewportSize({width:1440,height:900});
await context.tracing.start({screenshots:true,snapshots:true,sources:true});
if(process.env.REVIEW_OFFLINE==='1')await context.setOffline(true);
const owned={phase,profile,controllerPid:process.pid,chromePid:chrome.pid,xvfbPid:xvfb.pid,controlPort:27138,debugPort:27139,started:new Date().toISOString(),offlineBeforeFirstNavigation:process.env.REVIEW_OFFLINE==='1',initialPages:context.pages().map(x=>x.url())};
fs.writeFileSync(path.join(ev,phase+'-browser-owned.json'),JSON.stringify(owned,null,2));
const shot=async(name,p=page)=>{await p.screenshot({path:path.join(ev,'screenshots',name+'.png'),fullPage:true});fs.writeFileSync(path.join(ev,name+'-ui.txt'),await p.locator('body').innerText());return {screenshot:path.join(ev,'screenshots',name+'.png'),url:p.url()};};
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
let busy=false,closing=false;
const server=http.createServer(async(req,res)=>{
 if(req.method!=='POST'||req.url!=='/step'){res.writeHead(404);res.end();return;}
 if(busy){res.writeHead(409);res.end('busy');return}busy=true;
 let raw='';for await (const chunk of req)raw+=chunk;
 let name='unknown';
 try{const input=JSON.parse(raw);name=input.name;fs.writeFileSync(path.join(root,'docs/reviews/v08/kanso-cold-371/steps',name+'.mjs'),input.code);
 const result=await new AsyncFunction('page','context','browser','fs','path','root','shot',input.code)(page,context,browser,fs,path,root,shot);
 const event={name,at:new Date().toISOString(),ok:true,result};fs.appendFileSync(path.join(ev,'actions.jsonl'),JSON.stringify(event)+'\n');fs.writeFileSync(path.join(ev,name+'-result.json'),JSON.stringify(event,null,2));res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(event));
 }catch(error){const event={name,at:new Date().toISOString(),ok:false,error:String(error),stack:error.stack};fs.appendFileSync(path.join(ev,'actions.jsonl'),JSON.stringify(event)+'\n');fs.writeFileSync(path.join(ev,name+'-failure.json'),JSON.stringify(event,null,2));try{await shot(name+'-failure')}catch{}res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(event));}
 finally{busy=false;}
});
server.listen(27138,'127.0.0.1',()=>console.log(JSON.stringify({ready:true,...owned})));
async function close(){if(closing)return;closing=true;server.close();await context.tracing.stop({path:path.join(ev,phase+'-trace.zip')});await browser.close().catch(()=>{});if(chrome.exitCode===null)chrome.kill('SIGTERM');await new Promise(r=>setTimeout(r,600));if(xvfb.exitCode===null)xvfb.kill('SIGTERM');console.log('REVIEW_BROWSER_CLOSED');setTimeout(()=>process.exit(0),300)}
process.on('SIGINT',close);process.on('SIGTERM',close);
