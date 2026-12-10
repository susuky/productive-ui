import fs from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import readline from 'node:readline';
import net from 'node:net';
import {pathToFileURL} from 'node:url';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const root='/home/nvidia/ping/productive-ui';
const docs=path.join(root,'docs/reviews/v08/actual-cold-458');
const evidence=path.join(root,'evidence/v08/actual-cold-458');
const artifacts=path.join(root,'.artifacts/actual-cold-458');
const source=path.join(root,'.artifacts/ordinary-refinement-443/visual-v4-a/source');
const dist=path.join(root,'.artifacts/ordinary-refinement-443/visual-v4-a/dist');
const nativeInput=path.join(root,'.artifacts/ordinary-refinement-443/handoff/natives/76-v4-native-complete.zip');
const launcher=path.join(root,'.artifacts/ordinary-refinement-443/handoff/launch-kanso.mjs');
const comparator=path.join(root,'docs/reviews/v08/novice-builder-433/compare-native-v2.py');
const display=':458',portBase=30180;
const children=[],contexts=[];let browser,rl,closing=false,closeReceipt;
const out=value=>console.log(JSON.stringify(value));
const record=(name,value)=>fs.writeFile(path.join(evidence,name),JSON.stringify(value,null,2)+'\n');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function child(name,argv,cwd=root,env={}){
 const p=spawn(argv[0],argv.slice(1),{cwd,env:{...process.env,...env},detached:true,stdio:['ignore','pipe','pipe']});
 const log=createWriteStream(path.join(artifacts,name+'.log'),{flags:'a'});
 p.stdout.pipe(log,{end:false});p.stderr.pipe(log,{end:false});
 const ended=new Promise(resolve=>p.once('close',(code,signal)=>{log.end();resolve({code,signal});}));
 const item={name,p,log,ended};children.push(item);out({childStarted:name,pid:p.pid});return item;
}
async function runChild(name,argv,cwd=root,env={}){const c=child(name,argv,cwd,env);const result=await c.ended;out({childFinished:name,pid:c.p.pid,...result});return result;}
async function ports(){
 return Promise.all(Array.from({length:20},(_,i)=>portBase+i).map(port=>new Promise(resolve=>{
  const socket=net.createConnection({host:'127.0.0.1',port});let done=false;
  const finish=status=>{if(done)return;done=true;socket.destroy();resolve({port,status});};
  socket.setTimeout(500,()=>finish('timeout'));socket.on('connect',()=>finish('listening'));socket.on('error',e=>finish(e.code==='ECONNREFUSED'?'closed':e.code));
 })));
}
async function startApp(name,port){
 const data=path.join(artifacts,'data-'+name);await fs.mkdir(data,{recursive:true});
 const c=child('runtime-'+name,['node',launcher,source,dist,data,String(port)]);
 for(let i=0;i<120;i++){
  if(c.p.exitCode!==null)throw Error(name+' runtime exited '+c.p.exitCode);
  try{const response=await fetch('http://127.0.0.1:'+port+'/');if(response.ok)return{name,port,data,pid:c.p.pid,url:'http://127.0.0.1:'+port+'/'};}catch{}
  await delay(250);
 }
 throw Error(name+' runtime did not become ready');
}
async function newPage(name,url,viewport={width:1440,height:900}){
 const context=await browser.newContext({viewport,acceptDownloads:true});
 context.setDefaultTimeout(8000);context.setDefaultNavigationTimeout(20000);
 const page=await context.newPage();contexts.push({name,context,page});
 page.on('pageerror',error=>fs.appendFile(path.join(evidence,'browser-errors.ndjson'),JSON.stringify({at:new Date().toISOString(),name,error:String(error)})+'\n'));
 await page.goto(url);await page.evaluate(()=>document.fonts.ready);await delay(400);return{context,page};
}
async function inspect(page){
 return page.evaluate(()=>({
  url:location.href,title:document.title,viewport:{width:innerWidth,height:innerHeight,outerWidth,outerHeight,dpr:devicePixelRatio},text:document.body.innerText,
  overflow:{width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth},
  controls:[...document.querySelectorAll('button,input,textarea,select,[contenteditable=true],[role=button]')].map(el=>({
   tag:el.tagName,type:el.getAttribute('type'),role:el.getAttribute('role'),id:el.id,class:el.className,
   name:el.getAttribute('aria-label'),title:el.getAttribute('title'),placeholder:el.getAttribute('placeholder'),
   text:el.innerText,value:el.getAttribute('type')==='password'?'[redacted]':el.value,
   visible:!!el.getClientRects().length,rect:{x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}
  }))
 }));
}
async function shot(name,page){await page.screenshot({path:path.join(evidence,name+'.png')});const value=await inspect(page);await record(name+'.json',value);return value;}
async function nativeShot(name){
 const dest=path.join(evidence,name+'.png');
 const r=spawnSync('import',['-display',display,'-window','root',dest],{encoding:'utf8'});
 if(r.status!==0)throw Error('native screenshot failed: '+r.status+' '+r.stderr);
 return {path:path.relative(root,dest)};
}
function desktop(args){const r=spawnSync('xdotool',args,{env:{...process.env,DISPLAY:display},encoding:'utf8'});if(r.status!==0)throw Error('desktop action failed: '+r.status+' '+r.stderr);return r.stdout.trim();}
const groupAlive=pid=>{try{process.kill(-pid,0);return true;}catch{return false;}};
async function close(){
 if(closing)return closeReceipt;closing=true;
 for(const item of contexts)try{await item.context.storageState({path:path.join(artifacts,'final-'+item.name+'-browser-storage.json')});}catch{}
 try{await browser?.close();}catch{}
 for(const c of [...children].reverse())if(groupAlive(c.p.pid))try{process.kill(-c.p.pid,'SIGTERM');}catch{}
 await delay(900);
 for(const c of children)if(groupAlive(c.p.pid))try{process.kill(-c.p.pid,'SIGKILL');}catch{}
 await delay(500);
 let xSocketExists=true;try{await fs.stat('/tmp/.X11-unix/X458');}catch{xSocketExists=false;}
 closeReceipt={at:new Date().toISOString(),controllerPid:process.pid,browserConnected:browser?.isConnected()||false,xSocketExists,
  children:children.map(c=>({name:c.name,pid:c.p.pid,exitCode:c.p.exitCode,signalCode:c.p.signalCode,processGroupAlive:groupAlive(c.p.pid)})),ports:await ports()};
 await record('controller-close.json',closeReceipt);return closeReceipt;
}
function finish(code){process.stdin.pause();rl?.close();process.stdout.write(JSON.stringify({closed:true,exitCode:code})+'\n',()=>process.exit(code));}
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>close().then(()=>finish(0)));
await fs.mkdir(evidence,{recursive:true});await fs.mkdir(artifacts,{recursive:true});
const state={fs,path,spawn,spawnSync,root,docs,evidence,artifacts,source,dist,nativeInput,launcher,comparator,display,portBase,children,contexts,out,record,delay,child,runChild,startApp,newPage,inspect,shot,nativeShot,desktop};
let exitCode=0;
try{
 const checked=await ports();await record('ports-before.json',checked);if(checked.some(p=>p.status!=='closed'))throw Error('allocated ports are not all free');
 try{await fs.stat('/tmp/.X11-unix/X458');throw Error('X458 already exists');}catch(error){if(error.code!=='ENOENT')throw error;}
 child('xvfb',['Xvfb',display,'-screen','0','1600x1200x24','-nolisten','tcp']);await delay(500);
 state.author=await startApp('author',portBase);
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:false,env:{...process.env,DISPLAY:display},args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000']});state.browser=browser;
 const author=await newPage('author',state.author.url);state.authorPage=author.page;state.authorContext=author.context;state.page=author.page;
 const initial=await shot('01-author-empty',author.page);
 out({ready:true,pid:process.pid,author:state.author,visibleText:initial.text,controls:initial.controls.filter(x=>x.visible)});
 rl=readline.createInterface({input:process.stdin});
 for await(const line of rl){
  if(!line.trim())continue;let cmd;
  try{cmd=JSON.parse(line);if(cmd.quit)break;out({stepStart:cmd.step});const module=await import(pathToFileURL(path.join(docs,cmd.step)).href+'?run='+Date.now());const result=await module.default(state,cmd);out({stepDone:cmd.step,result});}
  catch(error){const failure={at:new Date().toISOString(),command:cmd,error:String(error),stack:error.stack};await fs.appendFile(path.join(evidence,'failures.ndjson'),JSON.stringify(failure)+'\n');try{await shot('failure-'+Date.now(),state.page);}catch{}out({stepFailure:failure});}
 }
}catch(error){exitCode=1;await record('controller-fatal.json',{at:new Date().toISOString(),error:String(error),stack:error.stack});out({fatal:String(error)});}
await close();finish(exitCode);
