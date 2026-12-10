import fs from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import readline from 'node:readline';
import {pathToFileURL} from 'node:url';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const root='/home/nvidia/ping/productive-ui';
const evidence=path.join(root,'evidence/v08/kanso-cold-431');
const docs=path.join(root,'docs/reviews/v08/kanso-cold-431');
const artifacts=path.join(root,'.artifacts/kanso-cold-431');
const source=path.join(artifacts,'source'),dist=path.join(artifacts,'dist');
const children=[]; let browser,context,page; let closing=false;
const out=(x)=>console.log(JSON.stringify(x));
const record=async(name,value)=>fs.writeFile(path.join(evidence,name),JSON.stringify(value,null,2));
const delay=(ms)=>new Promise(r=>setTimeout(r,ms));
async function disk(){const s=await fs.statfs('/');const use=(s.blocks-s.bavail)/s.blocks*100;if(use>=80)throw Error('Root disk threshold: '+use);return {usedPercent:use,availableBytes:s.bavail*s.bsize};}
function child(name,argv,env={}){const p=spawn(argv[0],argv.slice(1),{cwd:root,env:{...process.env,...env},detached:true,stdio:['ignore','pipe','pipe']});const log=createWriteStream(path.join(evidence,name+'.log'),{flags:'a'});p.stdout.pipe(log);p.stderr.pipe(log);children.push({name,p,log});return p;}
async function startApp(name,port){const data=path.join(artifacts,'data-'+name);await fs.mkdir(data,{recursive:false});const p=child('runtime-'+name,['node',path.join(root,'docs/reviews/v08/actual-refinement-427/run.mjs'),String(port)],{KANSO_SOURCE_DIR:source,KANSO_DIST_DIR:dist,DATA_DIR:data});for(let i=0;i<120;i++){if(p.exitCode!==null)throw Error('Runtime exited '+p.exitCode);try{const r=await fetch('http://127.0.0.1:'+port+'/');if(r.ok)return {name,port,data,pid:p.pid,url:'http://127.0.0.1:'+port+'/'};}catch{}await delay(250);}throw Error('Runtime readiness timeout');}
async function shot(name,p=page){await p.screenshot({path:path.join(evidence,name+'.png')});const v=await p.evaluate(()=>({url:location.href,title:document.title,viewport:{width:innerWidth,height:innerHeight},text:document.body.innerText,controls:[...document.querySelectorAll('button,input,textarea,[contenteditable=true],select,[role=button]')].map(el=>({tag:el.tagName,role:el.getAttribute('role'),name:el.getAttribute('aria-label'),title:el.getAttribute('title'),placeholder:el.getAttribute('placeholder'),text:el.innerText,value:el.value,visible:!!(el.getClientRects().length),rect:{x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}})),overflow:{scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth}}));await record(name+'.json',v);return v;}
async function close(){if(closing)return;closing=true;try{await browser?.close();}catch{}for(const c of [...children].reverse()){try{process.kill(-c.p.pid,'SIGTERM');}catch{}}await delay(700);for(const c of children){if(c.p.exitCode===null){try{process.kill(-c.p.pid,'SIGKILL');}catch{}}c.log.end();}await record('controller-close.json',{at:new Date().toISOString(),children:children.map(c=>({name:c.name,pid:c.p.pid,exitCode:c.p.exitCode,signalCode:c.p.signalCode})),disk:await disk()});out({closed:true});}
process.on('SIGINT',()=>close().then(()=>process.exit(0)));process.on('SIGTERM',()=>close().then(()=>process.exit(0)));
await fs.mkdir(evidence,{recursive:true});await fs.mkdir(artifacts,{recursive:true});await fs.mkdir(path.join(evidence,'inputs'),{recursive:true});
await record('initial-disk.json',await disk());
const original=path.join(root,'evidence/v08/actual-refinement-427');
for(const n of ['final-receiver-workspace.zip','final-independent-419-workspace.zip'])await fs.copyFile(path.join(original,'natives',n),path.join(evidence,'inputs',n));
for(const [zip,to] of [['candidate-source.zip',source],['candidate-build.zip',dist]]){await fs.mkdir(to,{recursive:false});const r=spawnSync('python3',['-c','import zipfile,sys; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])',path.join(original,zip),to],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr);}
try{await fs.access(path.join(source,'node_modules'));}catch{await fs.symlink('/home/nvidia/ping/kanso/node_modules',path.join(source,'node_modules'),'dir');}
await record('setup.json',{at:new Date().toISOString(),sourceArchive:path.join(original,'candidate-source.zip'),buildArchive:path.join(original,'candidate-build.zip'),source,dist,disk:await disk()});
child('xvfb',['Xvfb',':431','-screen','0','1600x1200x24','-nolisten','tcp']);await delay(500);
const main=await startApp('main',29400);
browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:false,env:{...process.env,DISPLAY:':431'},args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1460,1000']});
context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});page=await context.newPage();
page.on('pageerror',e=>fs.appendFile(path.join(evidence,'browser-errors.ndjson'),JSON.stringify({at:new Date().toISOString(),error:String(e)})+'\n'));
await page.goto(main.url);await page.waitForTimeout(700);
const state={fs,path,spawn,spawnSync,root,evidence,docs,artifacts,source,dist,browser,context,page,main,startApp,shot,record,delay,out,children};
out({ready:true,main,pid:process.pid,empty:await shot('first-empty-1440')});
const rl=readline.createInterface({input:process.stdin});
for await(const line of rl){if(!line.trim())continue;let cmd;try{cmd=JSON.parse(line);if(cmd.quit){await close();break;}out({stepStart:cmd.step});const m=await import(pathToFileURL(path.join(docs,cmd.step)).href+'?run='+Date.now());const result=await m.default(state,cmd);out({stepDone:cmd.step,result});}catch(e){const fail={at:new Date().toISOString(),command:cmd,error:String(e),stack:e.stack};await fs.appendFile(path.join(evidence,'failures.ndjson'),JSON.stringify(fail)+'\n');out({stepFailure:fail});}}
await close();
