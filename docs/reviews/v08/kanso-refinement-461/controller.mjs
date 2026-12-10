import fs from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import readline from 'node:readline';
import net from 'node:net';
import {pathToFileURL} from 'node:url';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const root='/home/nvidia/ping/productive-ui';
const docs=path.join(root,'docs/reviews/v08/kanso-refinement-461');
const evidence=path.join(root,'evidence/v08/kanso-refinement-461');
const artifacts=path.join(root,'.artifacts/kanso-refinement-461');
const source=path.join(artifacts,'source'),dist=path.join(artifacts,'dist');
const baselineSource=path.join(root,'.artifacts/ordinary-refinement-443/visual-v4-a/source'),baselineDist=path.join(root,'.artifacts/ordinary-refinement-443/visual-v4-a/dist');
const children=[],contexts=[];let browser,rl,closing=false,closeReceipt;
const out=value=>console.log(JSON.stringify(value));
const record=(name,value)=>fs.writeFile(path.join(evidence,name),JSON.stringify(value,null,2)+'\n');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function disk(enforce=true){const stat=await fs.statfs('/');const value={usedPercent:(stat.blocks-stat.bavail)/stat.blocks*100,availableBytes:stat.bavail*stat.bsize};if(enforce&&value.usedPercent>=80)throw Error('Root disk is at '+value.usedPercent+'%');return value;}
function child(name,argv,cwd=root,env={}){
 const p=spawn(argv[0],argv.slice(1),{cwd,env:{...process.env,...env},detached:true,stdio:['ignore','pipe','pipe']});
 const log=createWriteStream(path.join(evidence,name+'.log'),{flags:'a'});
 p.stdout.pipe(log,{end:false});p.stderr.pipe(log,{end:false});
 const ended=new Promise(resolve=>p.once('close',(code,signal)=>{log.end();resolve({code,signal});}));
 const item={name,p,log,ended};children.push(item);out({childStarted:name,pid:p.pid});return item;
}
async function runChild(name,argv,cwd=root,env={}){const c=child(name,argv,cwd,env);const result=await c.ended;out({childFinished:name,pid:c.p.pid,...result});return result;}
async function startApp(name,port,useSource=source,useDist=dist){
 const data=path.join(artifacts,'data-'+name);await fs.mkdir(data,{recursive:true});
 const c=child('runtime-'+name,['node',path.join(root,'.artifacts/ordinary-refinement-443/handoff/launch-kanso.mjs'),useSource,useDist,data,String(port)],root);
 for(let i=0;i<120;i++){if(c.p.exitCode!==null)throw Error(name+' runtime exited '+c.p.exitCode);try{const response=await fetch('http://127.0.0.1:'+port+'/');if(response.ok)return{name,port,data,pid:c.p.pid,url:'http://127.0.0.1:'+port+'/'};}catch{}await delay(250);}
 throw Error(name+' runtime did not become ready');
}
async function newPage(name,url,viewport={width:1440,height:900}){
 const context=await browser.newContext({viewport,acceptDownloads:true});
 context.setDefaultTimeout(8000);context.setDefaultNavigationTimeout(20000);
 const page=await context.newPage();contexts.push({name,context,page});
 page.on('pageerror',error=>fs.appendFile(path.join(evidence,'browser-errors.ndjson'),JSON.stringify({at:new Date().toISOString(),name,error:String(error)})+'\n'));
 await page.goto(url);await page.evaluate(()=>document.fonts.ready);await delay(400);return{context,page};
}
async function shot(name,page){
 await page.screenshot({path:path.join(evidence,name+'.png')});
 const observed=await page.evaluate(()=>({url:location.href,title:document.title,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},text:document.body.innerText,overflow:{width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth},controls:[...document.querySelectorAll('button,input,textarea,select,[contenteditable=true],[role=button]')].map(el=>({tag:el.tagName,name:el.getAttribute('aria-label'),title:el.getAttribute('title'),text:el.innerText,value:el.value,visible:!!el.getClientRects().length,rect:{x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}}))}));
 await record(name+'.json',observed);return observed;
}
const groupAlive=pid=>{try{process.kill(-pid,0);return true;}catch{return false;}};
async function close(){
 if(closing)return closeReceipt;closing=true;
 for(const item of contexts)try{await item.context.storageState({path:path.join(evidence,'final-'+item.name+'-browser-storage.json')});}catch{}
 try{await browser?.close();}catch{}
 for(const c of [...children].reverse())if(groupAlive(c.p.pid))try{process.kill(-c.p.pid,'SIGTERM');}catch{}
 await delay(900);
 for(const c of children)if(groupAlive(c.p.pid))try{process.kill(-c.p.pid,'SIGKILL');}catch{}
 await delay(500);
 const ports=await Promise.all(Array.from({length:20},(_,i)=>30260+i).map(port=>new Promise(resolve=>{
  const socket=net.createConnection({host:'127.0.0.1',port});let done=false;
  const finish=status=>{if(done)return;done=true;socket.destroy();resolve({port,status});};
  socket.setTimeout(500,()=>finish('timeout'));socket.on('connect',()=>finish('listening'));socket.on('error',e=>finish(e.code==='ECONNREFUSED'?'closed':e.code));
 })));
 let xSocketExists=true;try{await fs.stat('/tmp/.X11-unix/X461');}catch{xSocketExists=false;}
 const remainingOwnedChrome=[];
 for(const id of await fs.readdir('/proc')){if(!/^\d+$/.test(id))continue;try{const cmd=await fs.readFile('/proc/'+id+'/cmdline','utf8');const env=await fs.readFile('/proc/'+id+'/environ','utf8');if(env.includes('DISPLAY=:461\0')&&/chrome/.test(cmd))remainingOwnedChrome.push(Number(id));}catch{}}
 closeReceipt={at:new Date().toISOString(),controllerPid:process.pid,browserConnected:browser?.isConnected()||false,remainingOwnedChrome,xSocketExists,children:children.map(c=>({name:c.name,pid:c.p.pid,exitCode:c.p.exitCode,signalCode:c.p.signalCode,processGroupAlive:groupAlive(c.p.pid)})),ports,disk:await disk(false)};
 await record('controller-close.json',closeReceipt);return closeReceipt;
}
function finish(code){process.stdin.pause();rl?.close();process.stdout.write(JSON.stringify({closed:true,exitCode:code})+'\n',()=>process.exit(code));}
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>close().then(()=>finish(0)));
await fs.mkdir(evidence,{recursive:true});await fs.mkdir(artifacts,{recursive:true});
const state={fs,path,spawn,spawnSync,root,docs,evidence,artifacts,source,dist,baselineSource,baselineDist,children,contexts,out,record,delay,disk,child,runChild,startApp,newPage,shot};
let exitCode=0;
try{
 const preparation=await import(pathToFileURL(path.join(docs,'prepare.mjs')).href);await preparation.default(state);
 for (const port of [30260,30262,30264]) await new Promise((resolve,reject)=>{const server=net.createServer();server.once('error',reject);server.listen(port,'127.0.0.1',()=>server.close(resolve));});
 child('xvfb',['Xvfb',':461','-screen','0','1600x1200x24','-nolisten','tcp']);await delay(500);
 state.baseline=await startApp('baseline',30260,baselineSource,baselineDist);
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:false,env:{...process.env,DISPLAY:':461'},args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000']});state.browser=browser;
 const baseline=await newPage('baseline',state.baseline.url);state.baselinePage=baseline.page;state.baselineContext=baseline.context;state.page=baseline.page;
 await shot('baseline-genuinely-empty',baseline.page);
 out({ready:true,pid:process.pid,baseline:state.baseline});
 rl=readline.createInterface({input:process.stdin});
 for await(const line of rl){
  if(!line.trim())continue;let cmd;
  try{cmd=JSON.parse(line);if(cmd.quit)break;out({stepStart:cmd.step});const module=await import(pathToFileURL(path.join(docs,cmd.step)).href+'?run='+Date.now());const result=await module.default(state,cmd);out({stepDone:cmd.step,result});}
  catch(error){const failure={at:new Date().toISOString(),command:cmd,error:String(error),stack:error.stack};await fs.appendFile(path.join(evidence,'failures.ndjson'),JSON.stringify(failure)+'\n');try{await shot('failure-'+Date.now(),state.page);}catch{}out({stepFailure:failure});}
 }
}catch(error){exitCode=1;await record('controller-fatal.json',{at:new Date().toISOString(),error:String(error),stack:error.stack});out({fatal:String(error)});}
await close();finish(exitCode);
