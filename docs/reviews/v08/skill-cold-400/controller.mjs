import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import readline from 'node:readline';
import {createRequire} from 'node:module';
const root='/home/nvidia/ping/productive-ui';
const own=path.join(root,'.artifacts/skill-cold-400');
const ev=path.join(root,'evidence/v08/skill-cold-400');
const docs=path.join(root,'docs/reviews/v08/skill-cold-400');
for(const p of [own,ev,docs,path.join(ev,'screens'),path.join(ev,'natives'),path.join(ev,'logs')])fs.mkdirSync(p,{recursive:true});
const event=(type,value)=>{fs.appendFileSync(path.join(ev,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),type,...value})+'\n');console.log(JSON.stringify({type,...value}));};
const run=(bin,args,options={})=>cp.execFileSync(bin,args,{encoding:'utf8',...options});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const children=[];
const spawn=(name,bin,args,options={})=>{const log=fs.openSync(path.join(ev,'logs',name+'.log'),'a');const c=cp.spawn(bin,args,{stdio:['ignore',log,log],...options});c.exited=new Promise(resolve=>c.on('exit',(code,signal)=>{c.exitOutcome={name,pid:c.pid,code,signal};event('child-exit',c.exitOutcome);fs.closeSync(log);resolve(c.exitOutcome);}));children.push(c);event('child-start',{name,pid:c.pid,bin,args});return c;};
const contexts={};
const req=createRequire(path.join(root,'package.json'));
let pw;for(const p of ['playwright','@playwright/test','/home/nvidia/ping/kanso/node_modules/playwright']){try{pw=req(p);break;}catch{}}
if(!pw)throw new Error('Installed Playwright unavailable');
async function shot(name,p=globalThis.page){await p.screenshot({path:path.join(ev,'screens',name+'.png'),fullPage:false});event('screenshot',{name,url:p.url()});}
async function ui(p=globalThis.page){return {url:p.url(),text:await p.locator('body').innerText(),controls:await p.locator('button,input,textarea,a,select,[contenteditable=true]').evaluateAll(es=>es.map(e=>({tag:e.tagName,role:e.getAttribute('role'),text:e.innerText||e.getAttribute('aria-label')||e.getAttribute('title')||'',label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),type:e.getAttribute('type'),href:e.getAttribute('href')})))};}
Object.assign(globalThis,{fs,path,cp,root,own,ev,docs,pw,run,sleep,event,spawn,children,contexts,shot,ui});
event('controller-ready',{pid:process.pid,node:process.version,start:new Date().toISOString(),deadline:new Date(Date.now()+7200000).toISOString(),disk:run('df',['-P',root]).trim()});
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of rl){if(!line.trim())continue;let msg;try{msg=JSON.parse(line);if(msg.close){event('controller-closing',{});break;}const result=await new Function('return (async()=>{'+msg.code+'\n})()')();event('step-result',{id:msg.id,result});}catch(e){event('step-error',{id:msg?.id,error:String(e),stack:e.stack});}}
event('controller-input-ended',{});
