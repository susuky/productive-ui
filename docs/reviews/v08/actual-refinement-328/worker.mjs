import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import readline from 'node:readline';
import {chromium} from '/home/nvidia/ping/kanso/node_modules/playwright/index.mjs';
import {enlargeText,restoreText} from '/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-328/skill321/scripts/text-enlargement.mjs';
const root='/home/nvidia/ping/productive-ui';
const owned=path.join(root,'.artifacts/actual-refinement-328');
const evidence=path.join(root,'evidence/v08/actual-refinement-328');
const docs=path.join(root,'docs/reviews/v08/actual-refinement-328');
fs.mkdirSync(evidence,{recursive:true});
const sessions={}; let serial=0;
const log=(type,data)=>fs.appendFileSync(path.join(evidence,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),type,...data})+'\n');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function child(exe,args,opts,label){
 const fd=fs.openSync(path.join(evidence,label+'.log'),'a');
 const p=spawn(exe,args,{...opts,stdio:['ignore','pipe','pipe']});
 p.stdout.on('data',d=>fs.writeSync(fd,d));p.stderr.on('data',d=>fs.writeSync(fd,d));
 p.on('error',error=>log('processError',{label,message:String(error)}));
 p.on('exit',(code,signal)=>{log('processExit',{label,pid:p.pid,code,signal});fs.closeSync(fd)});
 log('processStart',{label,pid:p.pid,exe,args});
 return p;
}
async function waitPort(port){for(let n=0;n<100;n++){try{let r=await fetch('http://127.0.0.1:'+port+'/');if(r.status<600)return;}catch{}await sleep(200);}throw Error('Port not ready '+port)}
async function startRuntime(s){
 if(s.product==='atlas'){
  s.runtime=child('/home/nvidia/ping/markword/.venv/bin/python',[path.join(root,'.artifacts/actual-refinement-314/frozen/review-tools/launch-atlas.py'),'--backend-root',path.join(root,'.artifacts/actual-refinement-314/frozen/atlas-source'),'--dist',path.join(root,'.artifacts/actual-refinement-314/frozen/atlas-dist'),'--state',s.state,'--port',String(s.port)],{cwd:root,env:{...process.env,NODE_BINARY:'/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'}},s.id+'-runtime');
 }else{
  const k=path.join(owned,s.variant||'baseline');
  s.runtime=child('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node',[path.join(k,'review-tools/launch-kanso.mjs'),path.join(k,'kanso-source')],{cwd:k,env:{...process.env,DATA_DIR:s.state,KANSO_DIST_DIR:path.join(k,'kanso-dist'),PORT:String(s.port),PREVIEW_PORT:String(s.port+1),HOST:'127.0.0.1',APP_ORIGIN:s.origin,CODEX_ENABLED:'false'}},s.id+'-runtime');
 }
 await waitPort(s.port);
 return {pid:s.runtime.pid,origin:s.origin,state:s.state};
}
async function launchChrome(s,offline=false){
 s.chrome=child('/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--window-size=1440,900','--remote-debugging-address=127.0.0.1','--remote-debugging-port='+s.cdp,'--user-data-dir='+s.profile,'about:blank'],{cwd:owned},s.id+'-chrome');
 await waitPort(s.cdp);
 s.browser=await chromium.connectOverCDP('http://127.0.0.1:'+s.cdp);
 s.context=s.browser.contexts()[0];s.page=s.context.pages()[0]||await s.context.newPage();
 s.bc=await s.browser.newBrowserCDPSession();s.pc=await s.context.newCDPSession(s.page);
 s.events=[];
 s.bc.on('Browser.downloadWillBegin',d=>{s.events.push({type:'willBegin',...d});log('downloadWillBegin',{session:s.id,...d})});
 s.bc.on('Browser.downloadProgress',d=>{s.events.push({type:'progress',...d});log('downloadProgress',{session:s.id,...d})});
 if(offline){await s.context.setOffline(true);log('offlineBeforeNavigation',{session:s.id,navigator:await s.page.evaluate(()=>navigator.onLine),url:s.page.url()})}
 await setSize(s,1440,900);
 return {chromePid:s.chrome.pid,url:s.page.url(),navigator:await s.page.evaluate(()=>navigator.onLine)};
}
async function start(id,product,port,cdp,variant='baseline'){
 const dir=path.join(owned,id);fs.mkdirSync(dir,{recursive:true});
 const s=sessions[id]={id,product,port,cdp,variant,origin:'http://127.0.0.1:'+port,state:path.join(dir,'state'),profile:path.join(dir,'chrome-profile')};
 const r=await startRuntime(s); const c=await launchChrome(s);
 await s.page.goto(s.origin);return {runtime:r,chrome:c,text:await s.page.locator('body').innerText()};
}
async function setSize(s,w,h){await s.page.setViewportSize({width:w,height:h});await sleep(200);return metrics(s)}
async function metrics(s){return s.page.evaluate(()=>({url:location.href,innerWidth,innerHeight,outerWidth,outerHeight,dpr:devicePixelRatio,screen:{width:screen.width,height:screen.height,availWidth:screen.availWidth,availHeight:screen.availHeight},visual:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},navigatorOnLine:navigator.onLine,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}))}
async function capture(s,label,native=false){
 await s.page.evaluate(()=>document.fonts.ready);await sleep(150);
 const file=path.join(evidence,label+'.png');
 if(native){const r=await s.pc.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(file,Buffer.from(r.data,'base64'))}else await s.page.screenshot({path:file,fullPage:false});
 const text=await s.page.locator('body').innerText();
 const m=await metrics(s);fs.writeFileSync(path.join(evidence,label+'.txt'),text);fs.writeFileSync(path.join(evidence,label+'.json'),JSON.stringify(m,null,2));
 return {file,metrics:m,text};
}
async function trace(s,label){await s.context.tracing.start({screenshots:true,snapshots:true,sources:false});s.traceLabel=label;log('traceStart',{session:s.id,label})}
async function stopTrace(s){if(s.traceLabel){await s.context.tracing.stop({path:path.join(evidence,s.traceLabel+'.zip')});s.traceLabel=null}}
async function download(s,label,fn){
 const dir=path.join(evidence,'downloads',String(++serial).padStart(3,'0')+'-'+label);fs.mkdirSync(dir,{recursive:true});
 await s.bc.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
 const old=s.events.length;await fn();
 for(let n=0;n<200;n++){const ev=s.events.slice(old).find(x=>x.type==='progress'&&x.state==='completed'&&x.filePath);if(ev){const bytes=fs.readFileSync(ev.filePath);const receipt={label,session:s.id,dir,event:ev,bytes:bytes.length,events:s.events.slice(old)};fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(receipt,null,2));return receipt;}await sleep(100)}
 const fail={label,session:s.id,dir,events:s.events.slice(old),failure:'No completed.filePath event within20s'};fs.writeFileSync(path.join(dir,'failure.json'),JSON.stringify(fail,null,2));throw Error(JSON.stringify(fail))
}
async function touch(s,loc){const b=await loc.boundingBox();if(!b)throw Error('No touch box');await s.pc.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await s.pc.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});await s.pc.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(200)}
async function closeChrome(s){await stopTrace(s);await s.bc.send('Browser.close');for(let n=0;n<100&&s.chrome.exitCode===null&&s.chrome.signalCode===null;n++)await sleep(100);return {pid:s.chrome.pid,exitCode:s.chrome.exitCode,signal:s.chrome.signalCode}}
async function closeRuntime(s){if(!s.runtime)return null;s.runtime.kill('SIGTERM');for(let n=0;n<100&&s.runtime.exitCode===null&&s.runtime.signalCode===null;n++)await sleep(100);return {pid:s.runtime.pid,exitCode:s.runtime.exitCode,signal:s.runtime.signalCode}}
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});let queue=Promise.resolve();
rl.on('line',line=>{queue=queue.then(async()=>{let req;try{req=JSON.parse(line);log('command',{id:req.id,code:req.code});const result=await new AsyncFunction('sessions','start','setSize','metrics','capture','trace','stopTrace','download','touch','closeChrome','closeRuntime','startRuntime','launchChrome','sleep','fs','path','root','owned','evidence','docs','enlargeText','restoreText',req.code)(sessions,start,setSize,metrics,capture,trace,stopTrace,download,touch,closeChrome,closeRuntime,startRuntime,launchChrome,sleep,fs,path,root,owned,evidence,docs,enlargeText,restoreText);console.log(JSON.stringify({id:req.id,ok:true,result}));}catch(e){const fail={id:req?.id,ok:false,error:String(e),stack:e.stack};log('commandFailure',fail);console.log(JSON.stringify(fail));}})});
console.log('ACTUAL_REFINEMENT_328_WORKER_READY');
