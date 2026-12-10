
import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const root=process.cwd(),ev=path.join(root,'evidence/v08/actual-cold-455');
const docs=path.join(root,'docs/reviews/v08/actual-cold-455');
const children=[];const contexts=[];
globalThis.fs=fs;globalThis.path=path;globalThis.ev=ev;globalThis.docs=docs;globalThis.root=root;
async function log(v){await fs.appendFile(path.join(ev,'actions.ndjson'),JSON.stringify({at:new Date().toISOString(),...v})+'\n');}
globalThis.log=log;
function child(exe,args,name,env={}){const o=spawn(exe,args,{cwd:root,env:{...process.env,...env},stdio:['ignore','pipe','pipe']}); children.push(o);o.stdout.on('data',async b=>fs.appendFile(path.join(ev,name+'.log'),b));o.stderr.on('data',async b=>fs.appendFile(path.join(ev,name+'.log'),b));return o;}
const xvfb=child('Xvfb',[':455','-screen','0','1920x1440x24','-nolisten','tcp'],'xvfb');
globalThis.openApp=async function(name,port,viewport={width:1440,height:1000}){
 const state=path.join(ev,'private',name);
 const server=child('python3',['.artifacts/actual-refinement-447/handoff/launch-atlas.py','--dist','.artifacts/actual-refinement-447/next/atlas-dist','--backend-root','.artifacts/actual-refinement-447/next/atlas-source','--state',state,'--port',String(port)],name+'-launcher',{NODE_BINARY:'/home/nvidia/.nvm/versions/node/v24.22.1/bin/node'});
 let ready=false;
 for(let i=0;i<100;i++){try{const r=await fetch('http://127.0.0.1:'+port);if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 if(!ready)throw new Error(name+' server did not become ready');
 const context=await chromium.launchPersistentContext(path.join(state,'chrome-profile'),{headless:false,executablePath:'/usr/bin/google-chrome',viewport,acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage'],env:{...process.env,DISPLAY:':455'}});
 contexts.push(context);await context.tracing.start({screenshots:true,snapshots:true,sources:false});
 const page=context.pages()[0]||await context.newPage();page.setDefaultTimeout(12000);
 page.on('pageerror',e=>log({event:'pageerror',app:name,message:e.message}));
 page.on('console',m=>{if(m.type()==='error')log({event:'console_error',app:name,text:m.text()});});
 page.on('response',r=>{if(r.status()>=400)log({event:'http_error',app:name,url:r.url(),status:r.status()});});
 await page.goto('http://127.0.0.1:'+port);
 const app={name,port,state,server,context,page};globalThis[name]=app;return app;
};
globalThis.capture=async function(label,page=globalThis.p){await page.screenshot({path:path.join(ev,'frames',label+'.png'),fullPage:false});await fs.writeFile(path.join(ev,'frames',label+'.txt'),await page.locator('body').innerText());return await page.locator('body').innerText();};
globalThis.shutdown=async function(){for(const c of contexts){try{const i=contexts.indexOf(c);await c.tracing.stop({path:path.join(ev,'trace-'+i+'.zip')});await c.close();}catch(e){await log({event:'close_error',message:e.message});}}for(const c of children.reverse()){if(c.exitCode===null)c.kill('SIGTERM');}await new Promise(r=>setTimeout(r,900));await log({event:'shutdown',children:children.map(c=>({pid:c.pid,exitCode:c.exitCode,signalCode:c.signalCode}))});return children.map(c=>({pid:c.pid,exitCode:c.exitCode,signalCode:c.signalCode}));};
process.on('SIGTERM',()=>shutdown().finally(()=>process.exit(0)));
await openApp('main',30100);globalThis.p=main.page;
await log({event:'ready',pid:process.pid,children:children.map(c=>c.pid)});console.log(JSON.stringify({ready:true,pid:process.pid,url:p.url(),body:await p.locator('body').innerText()}));
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of rl){if(!line.trim())continue;let cmd;try{cmd=JSON.parse(line);await log({event:'start',id:cmd.id,code:cmd.code});const result=await(new Function('return (async()=>{'+cmd.code+'})()'))();await log({event:'end',id:cmd.id,result});console.log(JSON.stringify({id:cmd.id,ok:true,result}));if(cmd.close){rl.close();break;}}catch(e){await log({event:'failure',id:cmd?.id,message:e.message,stack:e.stack});try{await capture('failure-'+String(cmd?.id).replace(/[^a-z0-9-]/gi,'-'));}catch{}console.log(JSON.stringify({id:cmd?.id,ok:false,error:e.message,stack:e.stack}));}}
