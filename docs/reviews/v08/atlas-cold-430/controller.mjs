import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import readline from 'node:readline';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';

const root='/home/nvidia/ping/productive-ui';
const scope='atlas-cold-430';
const artifacts=path.join(root,'.artifacts',scope);
const evidence=path.join(root,'evidence/v08',scope);
const docs=path.join(root,'docs/reviews/v08',scope);
await fs.mkdir(artifacts,{recursive:true});
await fs.mkdir(evidence,{recursive:true});
const g={fs,path,spawn,execFileSync,chromium,root,scope,artifacts,evidence,docs,children:[],contexts:[],pages:{},display:':430'};
g.log=async(type,data)=>{const item={time:new Date().toISOString(),type,...data};await fs.appendFile(path.join(evidence,'actions.ndjson'),JSON.stringify(item)+'\n');process.stdout.write(JSON.stringify(item)+'\n');};
g.child=async(name,argv,args,env={})=>{
 const log=await fs.open(path.join(evidence,name+'.log'),'a');
 const p=spawn(argv,args,{cwd:root,env:{...process.env,...env},stdio:['ignore',log.fd,log.fd]});
 g.children.push({name,p,log});
 await g.log('child',{name,pid:p.pid});
 return p;
};
g.capture=async(name,page,fullPage=false)=>{
 const target=path.join(evidence,name+'.png');
 await page.screenshot({path:target,fullPage});
 const state=await page.evaluate(()=>({url:location.href,title:document.title,viewport:{width:innerWidth,height:innerHeight,devicePixelRatio},body:document.body.innerText,fields:[...document.querySelectorAll('input,textarea,select')].map(e=>({tag:e.tagName,type:e.type,label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.value})),scroll:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,x:scrollX,y:scrollY}}));
 await fs.writeFile(path.join(evidence,name+'.json'),JSON.stringify(state,null,2));
 return {image:target,state};
};
g.desktop=async(name)=>{
 const target=path.join(evidence,name+'.png');
 execFileSync('python3',['-c','from PIL import ImageGrab; ImageGrab.grab(xdisplay=":430").save('+JSON.stringify(target)+')'],{env:{...process.env,DISPLAY:g.display}});
 return target;
};
g.xkey=(...keys)=>execFileSync('xdotool',['key','--clearmodifiers',...keys],{env:{...process.env,DISPLAY:g.display}});
g.xtype=text=>execFileSync('xdotool',['type','--clearmodifiers','--delay','1',text],{env:{...process.env,DISPLAY:g.display}});
g.startApp=async(name,port)=>{
 const state=path.join(artifacts,name+'-state');
 await fs.mkdir(state,{recursive:true});
 const p=await g.child(name+'-runtime','python3',['.artifacts/actual-refinement-428/review-tools/launch-atlas.py','--dist','.artifacts/actual-refinement-428/after/atlas-dist','--backend-root','.artifacts/actual-refinement-428/after/atlas-source','--state',state,'--port',String(port)],{NODE_BINARY:'/home/nvidia/.nvm/versions/node/v24.22.1/bin/node'});
 let ok=false;
 for(let i=0;i<100;i++){try{const r=await fetch('http://127.0.0.1:'+port+'/');if(r.ok){ok=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 if(!ok)throw new Error('Runtime did not become ready: '+name);
 const access=JSON.parse(await fs.readFile(path.join(state,'access-private.json'),'utf8'));
 const context=await chromium.launchPersistentContext(path.join(artifacts,name+'-profile'),{executablePath:'/usr/bin/google-chrome',headless:false,viewport:{width:1440,height:1000},acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1456,1090','--no-first-run','--no-default-browser-check'],env:{...process.env,DISPLAY:g.display}});
 g.contexts.push({name,context});const page=context.pages()[0]||await context.newPage();g.pages[name]=page;
 await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
 g[name]={port,state,p,access,context,page};
 return {name,port,url:page.url(),body:await page.locator('body').innerText()};
};
g.close=async()=>{
 for(const item of [...g.contexts].reverse()){try{await item.context.close();await g.log('browser-closed',{name:item.name});}catch(e){await g.log('browser-close-error',{name:item.name,error:String(e)});}}
 for(const item of [...g.children].reverse()){if(item.p.exitCode===null){item.p.kill('SIGTERM');await new Promise(r=>{const timer=setTimeout(r,3000);item.p.once('exit',()=>{clearTimeout(timer);r();});});if(item.p.exitCode===null)item.p.kill('SIGKILL');}await item.log.close().catch(()=>{});await g.log('child-closed',{name:item.name,pid:item.p.pid,exitCode:item.p.exitCode,signal:item.p.signalCode});}
 await fs.writeFile(path.join(evidence,'closure.json'),JSON.stringify({time:new Date().toISOString(),children:g.children.map(i=>({name:i.name,pid:i.p.pid,exitCode:i.p.exitCode,signal:i.p.signalCode})),browsers:g.contexts.map(i=>i.name)},null,2));
};
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
await g.log('controller-ready',{pid:process.pid,root,evidence});
for await(const line of rl){if(!line.trim())continue;const command=JSON.parse(line);
 try{
  await g.log('command-start',command);
  if(command.action==='close'){await g.close();await g.log('controller-closed',{});break;}
  if(command.action==='status'){await g.log('status',{children:g.children.map(i=>({name:i.name,pid:i.p.pid,exitCode:i.p.exitCode})),pages:Object.keys(g.pages)});continue;}
  if(command.action!=='step')throw new Error('Unknown command');
  const modulePath=path.join(docs,'steps',command.file);
  const mod=await import('file://'+modulePath);
  const result=await mod.default(g);
  await g.log('command-complete',{file:command.file,result});
 }catch(error){
  const fail={command,error:String(error),stack:error.stack};
  const name='first-failure-'+Date.now();
  await fs.writeFile(path.join(evidence,name+'.json'),JSON.stringify(fail,null,2));
  for(const [key,p]of Object.entries(g.pages)){try{await g.capture(name+'-'+key,p);}catch{}}
  await g.log('command-failed',fail);
 }
}
