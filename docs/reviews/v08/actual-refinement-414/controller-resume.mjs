import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import readline from 'node:readline';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
Object.assign(globalThis,{fs,path,cp,chromium});
globalThis.root='/home/nvidia/ping/productive-ui';
globalThis.A=path.join(root,'.artifacts/actual-refinement-414');
globalThis.E=path.join(root,'evidence/v08/actual-refinement-414');
globalThis.R=path.join(root,'docs/reviews/v08/actual-refinement-414');
globalThis.base=path.join(root,'.artifacts/actual-refinement-396/after/atlas-source');
for(const d of [A,E,R,path.join(E,'screens'),path.join(E,'natives')])fs.mkdirSync(d,{recursive:true});
globalThis.event=(kind,data={})=>fs.appendFileSync(path.join(E,'actions.ndjson'),JSON.stringify({time:new Date().toISOString(),kind,...data})+'\n');
globalThis.save=(name,value)=>fs.writeFileSync(path.join(E,name),typeof value==='string'?value:JSON.stringify(value,null,2)+'\n');
globalThis.sleep=ms=>new Promise(r=>setTimeout(r,ms));
globalThis.sh=(exe,args=[],options={})=>cp.execFileSync(exe,args,{encoding:'utf8',...options});
globalThis.ownedChildren=[];
globalThis.xvfb=null;
globalThis.startServer=async(label,dist,port)=>{
 const state=path.join(A,'runtime',label);const fd=fs.openSync(path.join(E,label+'-server.log'),'a');
 const child=cp.spawn('/home/nvidia/ping/markword/.venv/bin/python',[path.join(root,'.artifacts/actual-refinement-396/after/review-tools/launch-atlas.py'),'--dist',dist,'--state',state,'--backend-root',base,'--port',String(port)],{cwd:root,env:{...process.env,NODE_BINARY:process.execPath},stdio:['ignore',fd,fd]});
 fs.closeSync(fd);ownedChildren.push(child);
 const info={label,dist,port,state,child,pid:child.pid,exit:null};child.once('exit',(code,signal)=>{info.exit={code,signal,time:new Date().toISOString()};event('server-exit',{label,pid:info.pid,...info.exit});});
 for(let i=0;i<100;i++){if(child.exitCode!==null)throw new Error('server exited '+child.exitCode);try{const res=await fetch('http://127.0.0.1:'+port);if(res.ok){event('server-start',{label,port,pid:child.pid});return info;}}catch{}await sleep(250);}
 throw new Error('server launch not ready; original log retained');
};
globalThis.closeServer=async(info)=>{info.child.kill('SIGTERM');for(let i=0;i<100&&info.exit===null;i++)await sleep(100);if(!info.exit)throw new Error('server did not close normally');event('server-close-observed',{label:info.label,pid:info.pid,...info.exit});return info.exit;};
globalThis.ownChromePids=profile=>fs.readdirSync('/proc').filter(x=>/^\d+$/.test(x)).flatMap(pid=>{try{const cmd=fs.readFileSync('/proc/'+pid+'/cmdline','utf8');return cmd.includes('--user-data-dir='+profile)?[{pid:Number(pid)}]:[];}catch{return[];}});
globalThis.launch=async(label,{offline=false,viewport={width:1440,height:900},hasTouch=true}={})=>{
 const profile=path.join(A,'profiles',label);fs.mkdirSync(profile,{recursive:true});
 const context=await chromium.launchPersistentContext(profile,{headless:false,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport,hasTouch,acceptDownloads:true,env:{...process.env,DISPLAY:':414'},args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-features=Translate,TranslateUI']});
 const pages=context.pages();const initial=pages.map(x=>x.url());await context.setOffline(offline);
 const page=pages[0]||await context.newPage();
 const info={label,profile,context,page,initial,pids:ownChromePids(profile)};event('browser-launched',{label,profile,offline,initialPages:initial,pids:info.pids});
 page.on('console',m=>{if(m.type()==='error')event('console-error',{label,text:m.text()});});page.on('pageerror',e=>event('pageerror',{label,error:e.message}));
 return info;
};
globalThis.closeBrowser=async(info)=>{const pids=ownChromePids(info.profile);await info.context.close();await sleep(250);const remain=ownChromePids(info.profile);const result={label:info.label,pidsBefore:pids,pidsAfter:remain,closed:remain.length===0};event('browser-close-observed',result);return result;};
globalThis.snap=async(page,name)=>{await page.screenshot({path:path.join(E,'screens',name+'.jpg'),type:'jpeg',quality:88,fullPage:false});event('screenshot',{name,url:page.url(),viewport:page.viewportSize()});return 'evidence/v08/actual-refinement-414/screens/'+name+'.jpg';};
globalThis.ui=async(page)=>({url:page.url(),text:(await page.locator('body').innerText()).slice(0,22000),controls:await page.locator('button,input,textarea,select,[contenteditable="true"],a').evaluateAll(els=>els.map(el=>({tag:el.tagName,role:el.getAttribute('role'),text:el.innerText?.slice(0,100),label:el.getAttribute('aria-label'),title:el.getAttribute('title'),placeholder:el.getAttribute('placeholder'),type:el.getAttribute('type')})))});
globalThis.xkey=(...keys)=>sh('xdotool',['key','--clearmodifiers',...keys],{env:{...process.env,DISPLAY:':414'}});
globalThis.nativeInput=path.join(root,'evidence/v08/atlas-cold-412/native/atlas412-complete-recipient-continued.atlas');
globalThis.portableRoot=path.join(A,'portable/atlas-refinement-369');
globalThis.portableAfter=path.join(portableRoot,'after');
globalThis.baselinePlanNotes=fs.readFileSync(path.join(E,'12-plan-original-notes.txt'),'utf8');
globalThis.finalPlanNotes=JSON.parse(fs.readFileSync(path.join(E,'33-final-plan-reopened-and-enlarged.json'),'utf8')).complete;
globalThis.audit414Processes=()=>fs.readdirSync('/proc').filter(x=>/^\d+$/.test(x)).flatMap(id=>{try{const cmd=fs.readFileSync('/proc/'+id+'/cmdline','utf8');return cmd.includes(A)||cmd.includes('Xvfb\0:414\0')?[{pid:Number(id),cmd:cmd.split('\0').join(' ')}]:[];}catch{return[];}});
process.on('unhandledRejection',error=>{event('unhandled-rejection',{error:String(error),stack:error?.stack});console.log(JSON.stringify({unhandledRejection:String(error),failedOperation:true}));});
event('controller-resumed-after-filechooser-timeout',{pid:process.pid,priorProcess:'630fe5ef76fe4f0880f552d742a3af4a',priorExitCode:1});
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
console.log(JSON.stringify({ready:true,pid:process.pid,root,A,E,remainingOwnedProcesses:audit414Processes(),profiles:fs.readdirSync(path.join(A,'profiles'))}));
for await(const line of rl){
 if(!line.trim())continue;let req;
 try{req=JSON.parse(line);event('command-start',{id:req.id,code:req.code});const result=await new AsyncFunction(req.code)();event('command-end',{id:req.id,ok:true});console.log(JSON.stringify({id:req.id,ok:true,result}));if(req.close){rl.close();process.stdin.pause();break;}}
 catch(e){event('command-end',{id:req?.id,ok:false,error:String(e),stack:e.stack});console.log(JSON.stringify({id:req?.id,ok:false,error:String(e),stack:e.stack}));}
}
event('controller-input-ended');
