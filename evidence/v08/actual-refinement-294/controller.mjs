import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import readline from 'node:readline';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url), {chromium}=require('/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-294/kanso-source/node_modules/playwright');
const root=process.cwd(), A=path.join(root,'.artifacts/actual-refinement-294'), E=path.join(root,'evidence/v08/actual-refinement-294'), D=path.join(root,'docs/reviews/v08/actual-refinement-294');
const N='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node', P='/home/nvidia/ping/markword/.venv/bin/python';
const S={servers:{},pages:{},mode:'main',variant:'before',browser:null,context:null,cdp:null,chrome:null,downloads:[],lifecycle:[]};
const log=(kind,data)=>fs.appendFileSync(path.join(E,'operations.jsonl'),JSON.stringify({at:new Date().toISOString(),kind,...data})+'\n');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const port=(app,mode=S.mode)=>(mode==='main'?25940:mode==='fresh'?25944:25948)+(app==='atlas'?0:1);
async function start(app,mode='main',variant='after'){
 const stateDir=path.join(E,'private',mode,app);fs.mkdirSync(stateDir,{recursive:true});
 const suffix=variant==='before'?'-before-dist':'-dist';
 const env={...process.env,NODE_BINARY:N,DATA_DIR:stateDir,KANSO_DIST_DIR:path.join(A,'kanso'+suffix),PORT:String(port(app,mode)),PREVIEW_PORT:String(port(app,mode)+1),HOST:'127.0.0.1',APP_ORIGIN:'http://127.0.0.1:'+port(app,mode),CODEX_ENABLED:'false'};
 const args=app==='atlas'?[P,path.join(A,'review-tools/launch-atlas.py'),'--backend-root',path.join(A,'atlas-source'),'--dist',path.join(A,'atlas'+suffix),'--state',stateDir,'--port',String(port(app,mode))]:[N,path.join(A,'review-tools/launch-kanso.mjs'),path.join(A,'kanso-source')];
 const fd=fs.openSync(path.join(E,'logs',mode+'-'+variant+'-'+app+'-server.log'),'a');
 const child=spawn(args[0],args.slice(1),{cwd:root,env,stdio:['ignore',fd,fd]});
 const exit=new Promise(resolve=>child.once('exit',(code,signal)=>{log('server-exit',{app,mode,pid:child.pid,code,signal});resolve({code,signal});}));
 S.servers[app]={child,exit,fd,mode,variant,port:port(app,mode)};
 log('server-start',{app,mode,variant,port:port(app,mode),pid:child.pid,args,stateDir});
 for(let i=0;i<150;i++){try{if((await fetch('http://127.0.0.1:'+port(app,mode))).ok)return {app,mode,variant,port:port(app,mode),pid:child.pid};}catch{}if(child.exitCode!==null)throw Error(app+' exited '+child.exitCode);await wait(100);}
 throw Error(app+' not ready');
}
async function stop(app){const s=S.servers[app];if(!s)return;if(s.child.exitCode===null)s.child.kill('SIGTERM');const result=await s.exit;fs.closeSync(s.fd);delete S.servers[app];return result;}
async function browser(mode='main',offline=false){
 S.mode=mode;S.downloads=[];const profile=path.join(E,'private','profile-'+mode);fs.mkdirSync(profile,{recursive:true});
 const launch=['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=25959','--user-data-dir='+profile,'about:blank'];
 const label=mode+'-'+Date.now();const fd=fs.openSync(path.join(E,'logs',label+'-chrome-stderr.log'),'a');
 const child=spawn('/usr/bin/google-chrome',launch,{cwd:root,stdio:['ignore','ignore','pipe']});child.stderr.on('data',b=>fs.writeSync(fd,b));
 const event={at:new Date().toISOString(),kind:'spawn',mode,pid:child.pid,args:launch,stderr:'logs/'+label+'-chrome-stderr.log'};S.lifecycle.push(event);log('chrome-spawn',event);
 const exit=new Promise(resolve=>child.once('exit',(code,signal)=>{const data={at:new Date().toISOString(),kind:'exit',mode,pid:child.pid,code,signal};S.lifecycle.push(data);log('chrome-exit',data);fs.closeSync(fd);resolve(data);}));
 S.chrome={child,exit};let version;
 for(let i=0;i<100;i++){try{version=await (await fetch('http://127.0.0.1:25959/json/version')).json();if(version.webSocketDebuggerUrl)break;}catch{}if(child.exitCode!==null)throw Error('Chrome exited');await wait(100);}
 S.browser=await chromium.connectOverCDP(version.webSocketDebuggerUrl);
 S.context=S.browser.contexts()[0];S.cdp=await S.browser.newBrowserCDPSession();
 const downloadPath=path.join(E,'downloads',mode);fs.mkdirSync(downloadPath,{recursive:true});
 S.cdp.on('Browser.downloadWillBegin',e=>{S.downloads.push({kind:'begin',...e});log('download-begin',e)});
 S.cdp.on('Browser.downloadProgress',e=>{S.downloads.push({kind:'progress',...e});log('download-progress',e)});
 await S.cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath,eventsEnabled:true});
 await S.context.setOffline(offline);S.context.on('page',p=>instrument(p));for(const p of S.context.pages())instrument(p);
 return {mode,offline,pid:child.pid,defaultContext:S.context===S.browser.contexts()[0],pages:S.context.pages().length};
}
function instrument(p){p.on('pageerror',e=>log('pageerror',{url:p.url(),error:e.message}));}
async function closeBrowser(){if(!S.chrome)return;try{await S.cdp.send('Browser.close')}catch{}const exit=await S.chrome.exit;S.browser=null;S.context=null;S.cdp=null;S.chrome=null;S.pages={};fs.writeFileSync(path.join(E,'chrome-lifecycle.json'),JSON.stringify(S.lifecycle,null,2));return exit;}
async function open(app){const p=await S.context.newPage();S.pages[app]=p;await p.setViewportSize({width:1440,height:900});await p.goto('http://127.0.0.1:'+port(app),{waitUntil:'domcontentloaded'});await wait(700);return snap(app);}
async function snap(app){const p=S.pages[app];return {url:p.url(),text:(await p.locator('body').innerText()).slice(0,18000),aria:(await p.locator('body').ariaSnapshot()).slice(0,26000)};}
async function dump(app,name){const result=await snap(app);fs.writeFileSync(path.join(E,name+'.json'),JSON.stringify(result,null,2));return result;}
async function shot(app,name){const p=S.pages[app];await p.screenshot({path:path.join(E,'screenshots',name+'.png'),fullPage:false});const metrics=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,bodyWidth:document.body.scrollWidth,rootFont:getComputedStyle(document.documentElement).fontSize,bodyFont:getComputedStyle(document.body).fontSize}));log('screenshot',{app,path:'screenshots/'+name+'.png',...metrics});return metrics;}
async function download(app,locator,name){const offset=S.downloads.length;await locator.click();let begin;for(let i=0;i<400;i++){begin=S.downloads.slice(offset).find(e=>e.kind==='begin');const done=begin&&S.downloads.slice(offset).find(e=>e.kind==='progress'&&e.guid===begin.guid&&e.state==='completed');if(done){if(!done.filePath)throw Error('Completed event missing filePath');const data=fs.readFileSync(done.filePath);const result={app,guid:begin.guid,url:begin.url,suggestedFilename:begin.suggestedFilename,filePath:done.filePath,bytes:data.length,completed:done};if(name){const target=path.join(E,'downloads',name);fs.copyFileSync(done.filePath,target);result.copy=target;}log('download-read',result);return result;}if(S.chrome.child.exitCode!==null||S.chrome.child.signalCode)throw Error('Chrome exited during download');await wait(75);}throw Error('No native completed download');}
async function tap(app,loc){const p=S.pages[app];await loc.scrollIntoViewIfNeeded();const b=await loc.boundingBox(),c=await S.context.newCDPSession(p);await c.send('Emulation.setTouchEmulationEnabled',{enabled:true});await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}
async function text200(app,width){const p=S.pages[app];await textSheet.reset(p);await p.setViewportSize({width,height:width===1440?900:width===390?844:740});await p.evaluate(()=>{window.scrollTo(0,0);for(const e of document.querySelectorAll('*'))if(e.scrollTop)e.scrollTop=0;});await textSheet.apply(p);await wait(200);}
const textSheet=await import('./text-resize-stylesheet.mjs');
Object.assign(globalThis,{fs,path,spawn,root,A,E,D,N,P,S,start,stop,browser,closeBrowser,open,snap,dump,shot,download,log,wait,tap,text200,textSheet,port});
console.log('CONTROLLER_READY');
for await(const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){
 if(!line.trim())continue;let req;
 try{req=JSON.parse(line);fs.writeFileSync(path.join(E,'runners',req.id+'.js'),req.code);log('operation-start',{id:req.id,code:req.code});const value=await eval('(async()=>{'+req.code+'})()');log('operation-result',{id:req.id,result:value??null});console.log(JSON.stringify({id:req.id,ok:true,result:value??null}));}
 catch(e){const failure={id:req?.id,ok:false,error:e.stack};log('operation-failure',failure);console.log(JSON.stringify(failure));}
}
await closeBrowser();for(const app of Object.keys(S.servers))await stop(app);
