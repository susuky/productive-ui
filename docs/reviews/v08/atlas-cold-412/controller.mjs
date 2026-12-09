import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';

const root='/home/nvidia/ping/productive-ui';
const scope='atlas-cold-412';
const ev=path.join(root,'evidence/v08',scope);
const doc=path.join(root,'docs/reviews/v08',scope);
const art=path.join(root,'.artifacts',scope);
for(const p of [ev,doc,art,path.join(ev,'screens'),path.join(ev,'native'),path.join(doc,'steps')]) await fs.mkdir(p,{recursive:true});
const children=[];
const g={fs,path,spawn,chromium,root,scope,ev,doc,art,children,contexts:[],servers:[],traces:[]};
g.log=async (kind,data)=>fs.appendFile(path.join(ev,'events.jsonl'),JSON.stringify({time:new Date().toISOString(),kind,data})+'\n');
g.startChild=(name,exe,args,opts={})=>{
 const out=spawn(exe,args,{cwd:root,env:{...process.env,DISPLAY:':412',NODE_BINARY:'/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'},...opts,stdio:['ignore','pipe','pipe']});
 children.push({name,process:out});
 out.stdout.on('data',d=>fs.appendFile(path.join(ev,name+'.stdout.log'),d));
 out.stderr.on('data',d=>fs.appendFile(path.join(ev,name+'.stderr.log'),d));
 out.on('exit',(code,signal)=>g.log('child-exit',{name,pid:out.pid,code,signal}));
 return out;
};
g.waitHttp=async (url,ms=60000)=>{
 const end=Date.now()+ms; while(Date.now()<end){try{const r=await fetch(url);if(r.ok)return;}catch{}await new Promise(r=>setTimeout(r,250));}throw Error('Timed out '+url);
};
g.launchServer=async(name,port,dist='.artifacts/actual-refinement-408/atlas-dist')=>{
 const state=path.join(art,'runtime-'+name);
 const proc=g.startChild('server-'+name,'/home/nvidia/ping/markword/.venv/bin/python',[path.join(root,'.artifacts/actual-refinement-396/after/review-tools/launch-atlas.py'),'--dist',path.join(root,dist),'--state',state,'--backend-root',path.join(root,'.artifacts/actual-refinement-396/after/atlas-source'),'--port',String(port)]);
 const server={name,port,state,proc};g.servers.push(server);await g.waitHttp('http://127.0.0.1:'+port);return server;
};
g.newBrowser=async(name,port,options={})=>{
 const profile=path.join(art,'profile-'+name);
 const context=await chromium.launchPersistentContext(profile,{executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:false,viewport:{width:1440,height:900},deviceScaleFactor:1,acceptDownloads:true,downloadsPath:path.join(ev,'native'),env:{...process.env,DISPLAY:':412'},args:['--disable-gpu','--no-sandbox','--disable-dev-shm-usage','--window-size=1460,1020'],...options});
 const b={name,port,profile,context};g.contexts.push(b);
 await context.tracing.start({screenshots:true,snapshots:true,sources:false});b.tracing=true;
 const page=context.pages()[0]||await context.newPage();
 page.on('pageerror',e=>g.log('pageerror',{browser:name,message:e.message}));
 page.on('console',m=>{if(m.type()==='error')g.log('console-error',{browser:name,text:m.text()});});
 page.setDefaultTimeout(15000);b.page=page;return b;
};
g.capture=async(label,page=g.page)=>{
 await page.screenshot({path:path.join(ev,'screens',label+'.png'),fullPage:false});
 const snapshot=await page.locator('body').innerText();
 const controls=await page.locator('button,input,textarea,select,[role=button],[contenteditable=true],a').evaluateAll(els=>els.map(el=>({tag:el.tagName,role:el.getAttribute('role'),text:el.innerText,label:el.getAttribute('aria-label'),placeholder:el.getAttribute('placeholder'),type:el.getAttribute('type'),disabled:el.disabled,rect:(()=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()})));
 await fs.writeFile(path.join(ev,label+'.txt'),snapshot);
 await fs.writeFile(path.join(ev,label+'-controls.json'),JSON.stringify(controls,null,2));
 return {label,url:page.url(),text:snapshot,controls};
};
g.closeBrowser=async b=>{if(b.tracing){await b.context.tracing.stop({path:path.join(ev,b.name+'-trace.zip')});b.tracing=false;}await b.context.close();b.closed=true;};
g.stopServer=async s=>{if(s.proc.exitCode!==null)return;s.proc.kill('SIGTERM');await new Promise(r=>s.proc.once('exit',r));};
g.cleanup=async()=>{for(const b of g.contexts){if(!b.closed)await g.closeBrowser(b);}for(const s of g.servers)await g.stopServer(s);if(g.xvfb&&g.xvfb.exitCode===null){g.xvfb.kill('SIGTERM');await new Promise(r=>g.xvfb.once('exit',r));}await g.log('controller-close',{contexts:g.contexts.map(b=>({name:b.name,closed:b.closed})),servers:g.servers.map(s=>({name:s.name,exitCode:s.proc.exitCode}))});};
g.xvfb=g.startChild('xvfb','Xvfb',[':412','-screen','0','1600x1100x24','-nolisten','tcp']);
await new Promise(r=>setTimeout(r,500));
g.server=await g.launchServer('main',27920);
g.browser=await g.newBrowser('main',27920);g.page=g.browser.page;
await g.page.goto('http://127.0.0.1:27920',{waitUntil:'networkidle'});
console.log(JSON.stringify({ready:true,pid:process.pid,task:'atlas-cold-412',url:g.page.url(),browser:'Chromium headed X412 with --disable-gpu',profile:g.browser.profile}));
const rl=readline.createInterface({input:process.stdin,terminal:false});
for await(const line of rl){
 if(!line.trim())continue;
 let cmd;
 try{
  cmd=JSON.parse(line);
  if(cmd.close){await g.cleanup();console.log(JSON.stringify({id:cmd.id,closed:true}));break;}
  await fs.writeFile(path.join(doc,'steps',cmd.id+'.mjs'),cmd.script+'\n');
  await g.log('command-start',{id:cmd.id});
  const fn=new (Object.getPrototypeOf(async function(){}).constructor)('g',cmd.script);
  const result=await fn(g);
  await fs.writeFile(path.join(ev,cmd.id+'-result.json'),JSON.stringify({ok:true,result},null,2));
  await g.log('command-end',{id:cmd.id,ok:true});
  console.log(JSON.stringify({id:cmd.id,ok:true,result}));
 }catch(e){
  const failure={id:cmd?.id||'unknown',ok:false,error:e.stack||String(e)};
  await fs.writeFile(path.join(ev,(cmd?.id||'unknown')+'-failure.json'),JSON.stringify(failure,null,2));
  await g.log('command-end',failure);console.log(JSON.stringify(failure));
 }
}
