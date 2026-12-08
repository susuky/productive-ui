import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright');
const root='/home/nvidia/ping/productive-ui';
const out=path.join(root,'evidence/v08/actual-refinement-308');
const art=path.join(root,'.artifacts/actual-refinement-308');
const node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node';
await fs.mkdir(path.join(out,'screenshots'),{recursive:true});
await fs.mkdir(path.join(out,'runs'),{recursive:true});
const r={browsers:{},backends:{},pages:{},out,art,root,node,fs,path,spawn,chromium};
async function event(x){await fs.appendFile(path.join(out,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),...x})+'\n');}
function ownedSpawn(name,exe,args,options={}){
 const child=spawn(exe,args,{cwd:root,env:{...process.env,PATH:path.dirname(node)+':'+process.env.PATH,...options.env},stdio:['ignore','pipe','pipe'],...options});
 const log=fss.createWriteStream(path.join(out,name+'.log'),{flags:'a'});
 child.stdout?.on('data',b=>log.write(b));child.stderr?.on('data',b=>log.write(b));
 child.on('error',e=>{log.write('SPAWN_ERROR '+e.stack+'\n');event({type:'spawn-error',name,message:e.message});});
 let exitResolve;const exited=new Promise(resolve=>exitResolve=resolve);
 child.once('exit',(code,signal)=>{log.end('EXIT '+JSON.stringify({code,signal})+'\n');event({type:'exit',name,pid:child.pid,code,signal});exitResolve({code,signal});});
 event({type:'spawn',name,pid:child.pid,exe,args});
 return {child,exited,name};
}
r.event=event;r.ownedSpawn=ownedSpawn;
r.waitUrl=async url=>{for(let i=0;i<100;i++){try{const x=await fetch(url);if(x.status<500)return x;}catch{}await new Promise(q=>setTimeout(q,100));}throw Error('not ready '+url);};
r.startBackend=async(phase,ap,kp,pp)=>{
 const state=path.join(art,'runtime-'+phase);await fs.mkdir(state,{recursive:true});
 const a=ownedSpawn('atlas-'+phase,node===null?'': '/home/nvidia/ping/markword/.venv/bin/python',[path.join(art,'atlas/review-tools/launch-atlas.py'),'--backend-root',path.join(art,'atlas/atlas-source'),'--dist',path.join(art,'atlas/atlas-candidate-dist'),'--state',path.join(state,'atlas'),'--port',String(ap)],{env:{...process.env,NODE_BINARY:node,PATH:path.dirname(node)+':'+process.env.PATH}});
 const k=ownedSpawn('kanso-'+phase,node,[path.join(art,'kanso/review-tools/launch-kanso.mjs'),path.join(art,'kanso/kanso-source')],{env:{...process.env,PATH:path.dirname(node)+':'+process.env.PATH,DATA_DIR:path.join(state,'kanso'),KANSO_DIST_DIR:path.join(art,'kanso/kanso-candidate-dist'),PORT:String(kp),PREVIEW_PORT:String(pp),HOST:'127.0.0.1',APP_ORIGIN:'http://127.0.0.1:'+kp,CODEX_ENABLED:'false'}});
 r.backends[phase]={a,k,state,ap,kp,pp};
 await Promise.all([r.waitUrl('http://127.0.0.1:'+ap),r.waitUrl('http://127.0.0.1:'+kp)]);
 return {phase,ap,kp,pp,pids:[a.child.pid,k.child.pid]};
};
r.stopBackend=async phase=>{const b=r.backends[phase];for(const s of [b.a,b.k])if(s.child.exitCode===null)s.child.kill('SIGTERM');return {a:await b.a.exited,k:await b.k.exited};};
r.startBrowser=async(name,debug,profile,viewport={width:1440,height:900})=>{
 const profilePath=path.join(art,profile);await fs.mkdir(profilePath,{recursive:true});
 const proc=ownedSpawn('chrome-'+name,'/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port='+debug,'--user-data-dir='+profilePath,'--window-size='+viewport.width+','+viewport.height,'about:blank']);
 const resp=await r.waitUrl('http://127.0.0.1:'+debug+'/json/version');const v=await resp.json();const browser=await chromium.connectOverCDP(v.webSocketDebuggerUrl);const context=browser.contexts()[0];const cdp=await browser.newBrowserCDPSession();
 const downloads=[];cdp.on('Browser.downloadWillBegin',e=>{downloads.push({type:'begin',...e});event({type:'download-begin',browser:name,...e});});cdp.on('Browser.downloadProgress',e=>{downloads.push({type:'progress',...e});event({type:'download-progress',browser:name,...e});});
 const page=context.pages()[0]||await context.newPage();await page.setViewportSize(viewport);
 await context.tracing.start({screenshots:true,snapshots:true,sources:false});
 context.on('page',p=>p.on('pageerror',e=>event({type:'pageerror',browser:name,message:e.message})));
 page.on('pageerror',e=>event({type:'pageerror',browser:name,message:e.message}));
 r.browsers[name]={proc,browser,context,cdp,page,downloads,profilePath,debug};r.pages[name]=page;
 return {name,pid:proc.child.pid,profile:profilePath,defaultContext:true,version:v.Browser};
};
r.stopBrowser=async name=>{const b=r.browsers[name];await b.context.tracing.stop({path:path.join(out,name+'-trace.zip')});await b.cdp.send('Browser.close').catch(e=>event({type:'browser-close-error',name,message:e.message}));const exit=await b.proc.exited;delete r.browsers[name];return exit;};
r.snapshot=async(page,name)=>{
 await page.screenshot({path:path.join(out,'screenshots',name+'.jpg'),quality:85,type:'jpeg',fullPage:false});
 const state=await page.evaluate(()=>({url:location.href,title:document.title,text:document.body.innerText,innerWidth,innerHeight,dpr:devicePixelRatio,online:navigator.onLine,scrollWidth:document.documentElement.scrollWidth,controls:[...document.querySelectorAll('button,input,textarea,select,[contenteditable=true],a')].map(e=>({tag:e.tagName,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),title:e.getAttribute('title'),text:(e.innerText||'').slice(0,180),placeholder:e.getAttribute('placeholder'),type:e.getAttribute('type'),value:e.value,href:e.getAttribute('href'),rect:JSON.stringify(e.getBoundingClientRect().toJSON())}))}));
 await fs.writeFile(path.join(out,'screenshots',name+'.json'),JSON.stringify(state,null,2));return state;
};
r.download=async(name,label,action)=>{
 const b=r.browsers[name],dir=path.join(out,'downloads',label);await fs.mkdir(dir,{recursive:true});const before=b.downloads.length;
 await b.cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
 await action();
 let done;for(let i=0;i<200;i++){done=b.downloads.slice(before).find(x=>x.type==='progress'&&x.state==='completed'&&x.filePath);if(done)break;const canceled=b.downloads.slice(before).find(x=>x.state==='canceled');if(canceled)throw Error('Download canceled '+JSON.stringify(canceled));await new Promise(q=>setTimeout(q,100));}
 if(!done)throw Error('No completed.filePath for '+label);
 const data=await fs.readFile(done.filePath);const record={label,directory:dir,completed:done,bytes:data.length,events:b.downloads.slice(before)};
 await fs.writeFile(path.join(out,'downloads',label+'.json'),JSON.stringify(record,null,2));return record;
};
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
let tail=Promise.resolve();let count=0;
const server=http.createServer((req,res)=>{if(req.method!=='POST'){res.end('review-controller');return;}let body='';req.on('data',x=>body+=x);req.on('end',()=>{tail=tail.then(async()=>{const id=String(++count).padStart(3,'0');await fs.writeFile(path.join(out,'runs',id+'.js'),body);try{const result=await new AsyncFunction('r',body)(r);const data={ok:true,id,result};await fs.writeFile(path.join(out,'runs',id+'.json'),JSON.stringify(data,null,2));res.end(JSON.stringify(data));}catch(e){const data={ok:false,id,error:e.stack};await fs.writeFile(path.join(out,'runs',id+'.json'),JSON.stringify(data,null,2));res.end(JSON.stringify(data));}});});});
r.server=server;
server.listen(26199,'127.0.0.1',()=>console.log('REVIEW_CONTROLLER_READY 26199'));
