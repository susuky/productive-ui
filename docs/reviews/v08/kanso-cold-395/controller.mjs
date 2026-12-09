import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import readline from 'node:readline';
import {createRequire} from 'node:module';
const root='/home/nvidia/ping/productive-ui';
const own=path.join(root,'.artifacts/kanso-cold-395');
const ev=path.join(root,'evidence/v08/kanso-cold-395');
const docs=path.join(root,'docs/reviews/v08/kanso-cold-395');
for(const p of [own,ev,docs,path.join(ev,'screens'),path.join(ev,'natives'),path.join(ev,'logs')])fs.mkdirSync(p,{recursive:true});
const event=(type,value)=>{fs.appendFileSync(path.join(ev,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),type,...value})+'\n');console.log(JSON.stringify({type,...value}));};
const req=createRequire(path.join(root,'package.json'));
let pw; for(const p of ['playwright','@playwright/test',path.join(root,'.artifacts/actual-refinement-392/frozen/candidate/source/node_modules/playwright'),' /home/nvidia/ping/kanso/node_modules/playwright'.trim()]){try{pw=req(p);break;}catch{}}
if(!pw)throw new Error('Installed Playwright unavailable');
const run=(bin,args,options={})=>cp.execFileSync(bin,args,{encoding:'utf8',...options});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const children=[];
const spawn=(name,bin,args,options={})=>{const log=fs.openSync(path.join(ev,'logs',name+'.log'),'a');const c=cp.spawn(bin,args,{stdio:['ignore',log,log],...options});c.exited=new Promise(resolve=>c.on('exit',(code,signal)=>{c.exitOutcome={name,pid:c.pid,code,signal};event('child-exit',c.exitOutcome);fs.closeSync(log);resolve(c.exitOutcome);}));children.push(c);event('child-start',{name,pid:c.pid,bin,args});return c;};
const servers={};
async function server(name,port){const data=path.join(own,'data-'+name);fs.mkdirSync(data,{recursive:true});const s=spawn('server-'+name,'node',[path.join(root,'.artifacts/actual-refinement-392/frozen/tools/review-runtime.mjs'),'frozen',String(port)],{cwd:root,env:{...process.env,KANSO_REVIEW_ROOT:path.join(root,'.artifacts/actual-refinement-392'),DATA_DIR:data}});s.port=port;s.name=name;servers[name]=s;for(let i=0;i<200;i++){if(s.exitOutcome)throw new Error('Server exited');try{const r=await fetch('http://127.0.0.1:'+(port+1));if(r.ok){event('server-ready',{name,port:port+1});return s;}}catch{}await sleep(100);}throw new Error('Server readiness timeout');}
const contexts={};
async function browser(name,port,{profile='profile-'+name}={}){const c=await pw.chromium.launchPersistentContext(path.join(own,profile),{headless:false,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport:{width:1440,height:900},acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-first-run','--disable-default-apps','--window-size=1440,1000'],env:{...process.env,DISPLAY:':395'}});c.on('close',()=>event('browser-context-closed',{name}));contexts[name]=c;const p=c.pages()[0]||await c.newPage();p.setDefaultTimeout(10000);await p.goto('http://127.0.0.1:'+(port+1),{waitUntil:'domcontentloaded'});await p.waitForTimeout(900);event('browser-ready',{name,url:p.url()});return {context:c,page:p};}
async function shot(name,p=globalThis.page){await p.screenshot({path:path.join(ev,'screens',name+'.png'),fullPage:false});event('screenshot',{name,url:p.url()});}
async function ui(p=globalThis.page){return {url:p.url(),text:await p.locator('body').innerText(),controls:await p.locator('button,input,textarea,a,select,[contenteditable=true]').evaluateAll(es=>es.map(e=>({tag:e.tagName,role:e.getAttribute('role'),text:e.innerText||e.getAttribute('aria-label')||e.getAttribute('title')||'',label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),type:e.getAttribute('type'),href:e.getAttribute('href')})))};}
const xvfb=spawn('xvfb','Xvfb',[':395','-screen','0','1600x1200x24','-nolisten','tcp']);
Object.assign(globalThis,{fs,path,cp,root,own,ev,docs,pw,run,sleep,event,spawn,children,servers,contexts,server,browser,shot,ui,xvfb});
event('controller-ready',{pid:process.pid,node:process.version,browserVersion:run('/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',['--version']).trim(),disk:run('df',['-P',root]).trim()});
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of rl){if(!line.trim())continue;let msg;try{msg=JSON.parse(line);if(msg.close){event('controller-closing',{});break;}const result=await new Function('return (async()=>{'+msg.code+'\n})()')();event('step-result',{id:msg.id,result});}catch(e){event('step-error',{id:msg?.id,error:String(e),stack:e.stack});}}
event('controller-input-ended',{});
