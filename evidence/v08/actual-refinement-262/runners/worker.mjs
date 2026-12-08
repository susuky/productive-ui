import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const root='/home/nvidia/ping/productive-ui',art=root+'/.artifacts/actual-refinement-262',out=root+'/evidence/v08/actual-refinement-262',docs=root+'/docs/reviews/v08/actual-refinement-262';
const node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node';
const require=createRequire(root+'/package.json');
fs.mkdirSync(art+'/private/tmp',{recursive:true});
process.env.TMPDIR=art+'/private/tmp';
const contexts={},pages={},runtimes={};
const inputs={atlas:out+'/inputs/atlas-after-review.atlas',kanso:out+'/inputs/kanso-after-review.zip'};
const definitions={
 atlas:{app:'atlas',port:25340},
 kanso:{app:'kanso',port:25342,previewPort:25343},
 'atlas-restore':{app:'atlas',port:25344},
 'kanso-restore':{app:'kanso',port:25346,previewPort:25347}
};
function listening(port){return new Promise(resolve=>{const s=net.createConnection({host:'127.0.0.1',port});s.once('connect',()=>{s.destroy();resolve(true)});s.once('error',()=>resolve(false));s.setTimeout(300,()=>{s.destroy();resolve(false)});});}
async function waitPort(port,want){const until=Date.now()+45000;while(Date.now()<until){if(await listening(port)===want)return;await new Promise(r=>setTimeout(r,200));}throw new Error('Port '+port+' did not become '+(want?'ready':'closed'));}
async function startRuntime(name,phase='before'){
 if(runtimes[name]?.child.exitCode===null)throw new Error(name+' already runs');
 const def=definitions[name];if(!def)throw new Error('Unknown owned runtime '+name);
 if(await listening(def.port))throw new Error('Owned port is occupied: '+def.port);
 const state=art+'/private/'+name;fs.mkdirSync(state,{recursive:true});
 const dist=art+'/'+def.app+(phase==='before'?'-before-dist':'-dist');
 const env={...process.env,HOST:'127.0.0.1',TMPDIR:art+'/private/tmp'};
 let argv,cwd;
 if(def.app==='atlas'){argv=['python3',docs+'/start-private-atlas.py','--dist',dist,'--state',state,'--port',String(def.port),'--backend-root',art+'/atlas-source'];cwd=root;}
 else {Object.assign(env,{DATA_DIR:state,PORT:String(def.port),PREVIEW_PORT:String(def.previewPort),KANSO_DIST_DIR:dist,KANSO_ACCESS_TOKEN:''});argv=[node,docs+'/kanso-runtime-independent.mjs'];cwd=art+'/kanso-source';}
 const log=fs.openSync(state+'/launcher.log','a');
 const child=spawn(argv[0],argv.slice(1),{cwd,env,stdio:['ignore',log,log]});fs.closeSync(log);
 const record={name,phase,app:def.app,port:def.port,previewPort:def.previewPort,pid:child.pid,state,dist,startedAt:new Date().toISOString()};
 runtimes[name]={...record,child};
 child.on('exit',(code,signal)=>{runtimes[name].exit={code,signal,at:new Date().toISOString()};});
 await waitPort(def.port,true);
 fs.appendFileSync(out+'/runtime-events.jsonl',JSON.stringify({...record,event:'started'})+'\n');
 console.log(JSON.stringify({event:'runtime-started',...record}));
 return record;
}
async function stopRuntime(name){
 const r=runtimes[name];if(!r)return null;
 if(r.child.exitCode===null&&r.child.signalCode===null){r.child.kill('SIGTERM');await new Promise(resolve=>r.child.once('exit',resolve));}
 await waitPort(r.port,false);if(r.previewPort)await waitPort(r.previewPort,false);
 const record={event:'stopped',name,pid:r.pid,port:r.port,previewPort:r.previewPort,exit:r.exit,at:new Date().toISOString()};
 fs.appendFileSync(out+'/runtime-events.jsonl',JSON.stringify(record)+'\n');return record;
}
async function openProfile(name,viewport={width:1440,height:900}){
 if(contexts[name])throw new Error('Profile already open: '+name);
 const context=await chromium.launchPersistentContext(art+'/private/profiles/'+name,{headless:true,viewport,acceptDownloads:true,downloadsPath:out+'/native',env:{...process.env,TMPDIR:art+'/private/tmp'},args:['--disable-dev-shm-usage']});
 contexts[name]=context;const page=context.pages()[0]||await context.newPage();pages[name]=page;
 page.on('pageerror',error=>fs.appendFileSync(out+'/page-errors.jsonl',JSON.stringify({name,message:error.message,at:new Date().toISOString()})+'\n'));
 page.on('console',m=>{if(m.type()==='error')fs.appendFileSync(out+'/console-errors.jsonl',JSON.stringify({name,message:m.text(),at:new Date().toISOString()})+'\n');});
 await page.goto('http://127.0.0.1:'+definitions[name].port,{waitUntil:'load'});return page;
}
async function closeProfile(name){
 if(!contexts[name])return;
 await contexts[name].close();delete contexts[name];delete pages[name];
 const record={event:'persistent-browser-closed',name,at:new Date().toISOString()};fs.appendFileSync(out+'/runtime-events.jsonl',JSON.stringify(record)+'\n');return record;
}
async function coldRestart(name,phase='after'){
 const closed=await closeProfile(name),stopped=await stopRuntime(name);const started=await startRuntime(name,phase);await openProfile(name);return {closed,stopped,started};
}
let sequence=fs.readdirSync(out+'/runs').filter(x=>x.endsWith('.json')).length;
let activeLabel='';
async function snap(name,tag,fullPage=false){
 const page=pages[name];if(!page)throw new Error('No page '+name);
 const prefix=activeLabel+'-'+name+'-'+tag,filename=out+'/captures/'+prefix+'.png';
 await page.screenshot({path:filename,fullPage});
 const evidence=await page.evaluate(()=>({url:location.href,title:document.title,text:document.body.innerText,viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,controls:[...document.querySelectorAll('button,input,textarea,select,a[href]')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,id:e.id,text:(e.innerText||'').slice(0,240),aria:e.getAttribute('aria-label'),title:e.getAttribute('title'),type:e.getAttribute('type'),placeholder:e.getAttribute('placeholder'),value:('value'in e?(e.type==='password'?'[redacted]':e.value):undefined),rect:e.getBoundingClientRect().toJSON()}))}));
 evidence.aria=await page.locator('body').ariaSnapshot();
 fs.writeFileSync(out+'/captures/'+prefix+'.json',JSON.stringify(evidence,null,2));
 return {capture:filename.slice(root.length+1),state:(out+'/captures/'+prefix+'.json').slice(root.length+1),viewport:evidence.viewport,scrollWidth:evidence.scrollWidth};
}
Object.assign(globalThis,{root,art,out,docs,fs,path,require,inputs,contexts,pages,runtimes,definitions,startRuntime,stopRuntime,openProfile,closeProfile,coldRestart,snap,listening});
async function closeAll(){
 const browser=[];for(const name of Object.keys(contexts))browser.push(await closeProfile(name));
 const servers=[];for(const name of Object.keys(runtimes))servers.push(await stopRuntime(name));
 const result={at:new Date().toISOString(),pid:process.pid,browser,servers};
 fs.writeFileSync(out+'/cleanup.json',JSON.stringify(result,null,2));console.log(JSON.stringify({closed:true,...result}));
}
console.log(JSON.stringify({ready:true,pid:process.pid,task:'actual-refinement-262',ports:definitions}));
const rl=readline.createInterface({input:process.stdin});
for await(const line of rl){
 if(!line.trim())continue;let req;
 try{
  req=JSON.parse(line);
  if(req.action==='close'){await closeAll();rl.close();process.stdin.pause();break;}
  activeLabel=String(++sequence).padStart(3,'0')+'-'+String(req.label||'native');
  fs.writeFileSync(out+'/runners/'+activeLabel+'.js',req.code);
  const fn=Object.getPrototypeOf(async function(){}).constructor;
  const result=await new fn(req.code)();
  const record={label:activeLabel,at:new Date().toISOString(),ok:true,result};fs.writeFileSync(out+'/runs/'+activeLabel+'.json',JSON.stringify(record,null,2));console.log(JSON.stringify(record));
 }catch(error){
  const failures=[];for(const name of Object.keys(pages)){try{failures.push(await snap(name,'first-failure'))}catch{}}
  const record={label:activeLabel,at:new Date().toISOString(),ok:false,firstFailure:true,error:error.stack,captures:failures};
  fs.writeFileSync(out+'/runs/'+activeLabel+'.json',JSON.stringify(record,null,2));console.log(JSON.stringify(record));
 }
}
