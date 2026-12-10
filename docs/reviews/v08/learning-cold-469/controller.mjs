import fs from 'node:fs/promises';
import path from 'node:path';
import net from 'node:net';
import {spawn,execFileSync} from 'node:child_process';
import readline from 'node:readline';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import {readNative,describeNative} from '../atlas-cold-430/native-values.mjs';

const root='/home/nvidia/ping/productive-ui',scope='learning-cold-469';
const artifacts=path.join(root,'.artifacts',scope,process.env.LEARNING469_MODE||'after'),evidence=path.join(root,'evidence/v08',scope,'private',process.env.LEARNING469_MODE||'after'),docs=path.join(root,'docs/reviews/v08',scope);
await fs.mkdir(artifacts,{recursive:true});await fs.mkdir(evidence,{recursive:true});
const g={fs,path,net,spawn,execFileSync,chromium,readNative,describeNative,root,scope,artifacts,evidence,docs,children:[],pages:{},apps:{},runtimes:{},display:':469',node:'/home/nvidia/.nvm/versions/node/v24.22.1/bin/node'};
g.log=async(type,data={})=>{const item={time:new Date().toISOString(),type,...data};await fs.appendFile(path.join(evidence,'actions.ndjson'),JSON.stringify(item)+'\n');process.stdout.write(JSON.stringify(item)+'\n');};
g.checkDisk=()=>{const rows=execFileSync('df',['-P',root],{encoding:'utf8'}).trim().split('\n'),used=Number(rows.at(-1).trim().split(/\s+/)[4].replace('%',''));if(used>=80)throw Error('Disk use '+used+'% exceeds the task limit');return {usedPercent:used};};
g.child=async(name,argv,args,env={})=>{
 const log=await fs.open(path.join(artifacts,name+'.log'),'a',0o600);
 const p=spawn(argv,args,{cwd:root,env:{...process.env,...env},stdio:['ignore',log.fd,log.fd]});
 g.children.push({name,p,log});await g.log('child',{name,pid:p.pid});return p;
};
g.run=async(name,argv,args,cwd=root)=>{
 const logPath=path.join(evidence,name+'.log'),log=await fs.open(logPath,'w');
 const p=spawn(argv,args,{cwd,env:{...process.env,PATH:path.dirname(g.node)+':'+process.env.PATH},stdio:['ignore',log.fd,log.fd]});
 g.children.push({name,p,log});const code=await new Promise((resolve,reject)=>{p.once('error',reject);p.once('exit',resolve);});
 await log.close();await g.log('run-complete',{name,pid:p.pid,code});return {code,output:(await fs.readFile(logPath,'utf8')).slice(-10000)};
};
g.capture=async(name,page,fullPage=false)=>{
 const target=path.join(evidence,name+'.png');await fs.mkdir(path.dirname(target),{recursive:true});await page.screenshot({path:target,fullPage});
 const state=await page.evaluate(()=>({url:location.href,title:document.title,viewport:{width:innerWidth,height:innerHeight,devicePixelRatio},body:document.body.innerText,fields:[...document.querySelectorAll('input,textarea,select')].filter(e=>e.type!=='password').map(e=>({tag:e.tagName,type:e.type,label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.value})),scroll:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,x:scrollX,y:scrollY}}));
 await fs.writeFile(path.join(evidence,name+'.json'),JSON.stringify(state,null,2));return {image:path.relative(root,target),viewport:state.viewport,scroll:state.scroll};
};
g.portFree=port=>new Promise((resolve,reject)=>{const s=net.createServer();s.once('error',reject);s.listen(port,'127.0.0.1',()=>s.close(()=>resolve(true)));});
g.ensureBrowser=async()=>{
 if(g.browser)return;g.checkDisk();
 try{await fs.access('/tmp/.X11-unix/X469');throw new Error('X469 is already in use');}catch(e){if(e.code!=='ENOENT')throw e;}
 await g.child('x463','Xvfb',[':469','-screen','0','1600x1200x24','-nolisten','tcp']);
 for(let i=0;i<50;i++){try{await fs.access('/tmp/.X11-unix/X469');break;}catch{}await new Promise(r=>setTimeout(r,100));}
 g.browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:false,args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1456,990','--no-first-run','--no-default-browser-check'],env:{...process.env,DISPLAY:g.display}});
};
g.startRuntime=async(name,port,source,dist)=>{
 await g.portFree(port);const state=path.join(artifacts,name+'-state');await fs.mkdir(state,{recursive:true});
 const p=await g.child(name+'-runtime','python3',['.artifacts/actual-refinement-447/handoff/launch-atlas.py','--dist',dist,'--backend-root',source,'--state',state,'--port',String(port)],{NODE_BINARY:g.node});
 let ready=false;for(let i=0;i<150;i++){try{const r=await fetch('http://127.0.0.1:'+port+'/');if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 if(!ready)throw new Error('Runtime did not become ready: '+name);
 const access=JSON.parse(await fs.readFile(path.join(state,'access-private.json'),'utf8'));
 g.runtimes[name]={name,port,source,dist,state,p,access};return {name,port};
};
g.openClient=async(runtimeName,name)=>{
 await g.ensureBrowser();const runtime=g.runtimes[runtimeName];if(!runtime)throw Error('Unknown runtime '+runtimeName);
 const context=await g.browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 await context.addInitScript(()=>{window.showSaveFilePicker=undefined;});
 const page=await context.newPage(),app={...runtime,name,runtimeName,context,page};g.apps[name]=app;g.pages[name]=page;
 await page.goto('http://127.0.0.1:'+runtime.port+'/',{waitUntil:'networkidle'});return app;
};
g.login=async(app,name)=>{
 const p=app.page;await p.locator('input[type="text"]').fill(name);await p.locator('input[type="password"]').fill(app.access.accessCode);
 try{await p.getByRole('button',{name:/^(登入|Sign in)$/}).click();await p.waitForTimeout(600);}finally{if(await p.locator('input[type="password"]').count())await p.locator('input[type="password"]').fill('');}
};
g.importNative=async(app,file)=>{
 const p=app.page;await p.getByRole('link',{name:/^(匯入既有紀錄|Import existing records)$/}).click();await p.getByText(/^(從完整備份還原|Restore from a full backup)$/).click();
 await p.locator('input[type=file][accept*=".atlas"]').setInputFiles(file);await p.waitForTimeout(250);p.once('dialog',d=>d.accept());
 await p.getByRole('button',{name:/^(確認還原或接續|Confirm restore or continue)$/}).click();
 await p.getByText(/All restore steps complete|所有還原步驟已完成|還原完成/).first().waitFor({state:'visible',timeout:45000});
 await p.waitForTimeout(500);app.input=file;return {body:await p.locator('body').innerText()};
};
g.exportNativeUI=async(app,label)=>{
 const p=app.page;await p.goto('http://127.0.0.1:'+app.port+'/#/settings/data',{waitUntil:'networkidle'});await p.reload({waitUntil:'networkidle'});
 const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Download current backup',exact:true}).click()]);
 const dir=path.join(artifacts,'natives');await fs.mkdir(dir,{recursive:true});const file=path.join(dir,app.name+'-'+label+'.atlas');await download.saveAs(file);return readNative(file);
};
g.close=async()=>{
 if(g.browser){await g.browser.close();await g.log('browser-closed',{name:'learning469'});}
 for(const item of [...g.children].reverse()){if(item.p.exitCode===null){item.p.kill('SIGTERM');await new Promise(r=>{const timer=setTimeout(r,3000);item.p.once('exit',()=>{clearTimeout(timer);r();});});if(item.p.exitCode===null)item.p.kill('SIGKILL');}await item.log.close().catch(()=>{});await g.log('child-closed',{name:item.name,pid:item.p.pid,exitCode:item.p.exitCode,signal:item.p.signalCode});}
 await fs.writeFile(path.join(evidence,'closure.json'),JSON.stringify({time:new Date().toISOString(),children:g.children.map(i=>({name:i.name,pid:i.p.pid,exitCode:i.p.exitCode,signal:i.p.signalCode})),browser:'learning469',disk:g.checkDisk()},null,2));
};
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});await g.log('controller-ready',{pid:process.pid,root,evidence,disk:g.checkDisk()});
for await(const line of rl){if(!line.trim())continue;let command;
 try{command=JSON.parse(line);await g.log('command-start',command);
  if(command.action==='close'){await g.close();await g.log('controller-closed');break;}
  if(command.action==='status'){await g.log('status',{children:g.children.map(i=>({name:i.name,pid:i.p.pid,exitCode:i.p.exitCode})),pages:Object.keys(g.pages)});continue;}
  if(command.action!=='step')throw new Error('Unknown command');
  const mod=await import('file://'+path.join(docs,'steps',command.file));const result=await mod.default(g,command);await g.log('command-complete',{file:command.file,result});
 }catch(error){const fail={command,error:String(error),stack:error.stack},name='first-failure-'+Date.now();await fs.writeFile(path.join(evidence,name+'.json'),JSON.stringify(fail,null,2));const observed={};
  for(const[key,p]of Object.entries(g.pages)){try{
   await g.capture(name+'-'+key,p);
   const snapshot=await p.locator('body').ariaSnapshot();
   await fs.writeFile(path.join(evidence,name+'-'+key+'-aria.yml'),snapshot);
   observed[key]={url:p.url(),controls:snapshot.split('\n').filter(line=>/^\s*- (button|link|option|menuitem|combobox|checkbox|radio|tab|treeitem|menu|dialog|listbox|navigation)\b/.test(line)),disclosures:await p.locator('details>summary').evaluateAll(es=>es.map(e=>({name:e.getAttribute('aria-label')||e.innerText,open:e.parentElement.open})))};
  }catch(captureError){observed[key]={url:p.url(),captureError:String(captureError)};}}
  await g.log('command-failed',{...fail,observed});}
}
