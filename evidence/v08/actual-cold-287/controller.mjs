import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import readline from 'node:readline';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('/home/nvidia/ping/productive-ui/.artifacts/actual-cold-287/kanso-source/node_modules/playwright');
const root=process.cwd();
const A=path.join(root,'.artifacts/actual-cold-287');
const E=path.join(root,'evidence/v08/actual-cold-287');
const N='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node';
const state={servers:{},context:null,pages:{},mode:'main'};
const log=(kind,data)=>fs.appendFileSync(path.join(E,'operations.jsonl'),JSON.stringify({at:new Date().toISOString(),kind,...data})+'\n');
async function start(app,mode='main') {
  const port=(mode==='main'?25760:25764)+(app==='atlas'?0:1);
  const stateDir=path.join(E,'private',mode,app);fs.mkdirSync(stateDir,{recursive:true});
  const env={...process.env,NODE_BINARY:N,DATA_DIR:stateDir,KANSO_DIST_DIR:path.join(A,'kanso-dist'),PORT:String(port),PREVIEW_PORT:String(port+1),HOST:'127.0.0.1',APP_ORIGIN:'http://127.0.0.1:'+port,CODEX_ENABLED:'false'};
  const args=app==='atlas'?['python3',path.join(A,'review-tools/launch-atlas.py'),'--backend-root',path.join(A,'atlas-source'),'--dist',path.join(A,'atlas-dist'),'--state',stateDir,'--port',String(port)]:[N,path.join(A,'review-tools/launch-kanso.mjs'),path.join(A,'kanso-source')];
  const fd=fs.openSync(path.join(E,'logs',mode+'-'+app+'-server.log'),'a');
  const child=spawn(args[0],args.slice(1),{cwd:root,env,stdio:['ignore',fd,fd]});
  state.servers[app]={child,port,mode,fd};log('server-start',{app,mode,port,pid:child.pid,args,stateDir});
  for(let i=0;i<100;i++){try{const r=await fetch('http://127.0.0.1:'+port);if(r.ok)return {app,mode,port,pid:child.pid};}catch{}if(child.exitCode!==null)throw Error(app+' launcher exited '+child.exitCode);await new Promise(r=>setTimeout(r,100));}
  throw Error(app+' not ready');
}
async function stop(app) {const s=state.servers[app];if(!s)return;await new Promise(resolve=>{s.child.once('exit',resolve);s.child.kill('SIGTERM')});fs.closeSync(s.fd);log('server-stop',{app,pid:s.child.pid,code:s.child.exitCode});delete state.servers[app];}
async function browser(mode='main',offline=false) {
  state.mode=mode;
  state.context=await chromium.launchPersistentContext(path.join(E,'private','profile-'+mode),{executablePath:'/usr/bin/google-chrome',headless:true,viewport:{width:1440,height:900},acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=25769']});
  await state.context.setOffline(offline);
  state.context.on('page',p=>instrument(p));
  for(const p of state.context.pages())instrument(p);
  log('browser-start',{mode,offline,cdpPort:25769,viewport:{width:1440,height:900}});
  return {mode,offline,pages:state.context.pages().length};
}
function instrument(p) {p.on('pageerror',e=>log('pageerror',{url:p.url(),error:e.message}));p.on('console',m=>{if(m.type()==='error')log('console-error',{url:p.url(),text:m.text()})});}
async function closeBrowser(){if(state.context){await state.context.close();state.context=null;state.pages={};log('browser-close',{mode:state.mode})}}
async function open(app) {const port=state.servers[app]?.port||((state.mode==='main'?25760:25764)+(app==='atlas'?0:1));const p=await state.context.newPage();state.pages[app]=p;await p.goto('http://127.0.0.1:'+port,{waitUntil:'domcontentloaded'});await p.waitForTimeout(900);return await snap(app);}
async function snap(app) {const p=state.pages[app];return {url:p.url(),text:(await p.locator('body').innerText()).slice(0,26000),aria:(await p.locator('body').ariaSnapshot()).slice(0,36000)}}
async function shot(app,name){const p=state.pages[app];const rel='screenshots/'+name+'.png';await p.screenshot({path:path.join(E,rel),fullPage:false});const metrics=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,bodyWidth:document.body.scrollWidth,rootFont:getComputedStyle(document.documentElement).fontSize,bodyFont:getComputedStyle(document.body).fontSize}));log('screenshot',{app,path:rel,...metrics});return {path:rel,...metrics};}
async function download(app,locator,name) {const p=state.pages[app];const promise=p.waitForEvent('download',{timeout:30000});await locator.click();const d=await promise;const file=path.join(E,'downloads',name||d.suggestedFilename());await d.saveAs(file);const result={app,file,suggestedFilename:d.suggestedFilename(),failure:await d.failure(),bytes:fs.statSync(file).size,url:d.url()};log('download',result);return result;}
Object.assign(globalThis,{fs,path,spawn,root,A,E,N,S:state,start,stop,browser,closeBrowser,open,snap,shot,download,log});
console.log('CONTROLLER_READY');
for await(const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){
 if(!line.trim())continue;
 let req;try{req=JSON.parse(line);log('operation-start',{id:req.id,code:req.code});const value=await eval('(async()=>{'+req.code+'})()');log('operation-result',{id:req.id,result:value??null});console.log(JSON.stringify({id:req.id,ok:true,result:value??null}));}catch(e){const failure={id:req?.id,ok:false,error:e.stack};log('operation-failure',failure);console.log(JSON.stringify(failure));}
}
await closeBrowser();for(const app of Object.keys(state.servers))await stop(app);
