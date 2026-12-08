import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',original=path.join(root,'evidence/v08/actual-cold-287'),runtime=path.join(root,'.artifacts/actual-cold-287'),work=path.join(root,'.artifacts/export-diagnosis-293/replay-direct-1'),out=path.join(root,'evidence/v08/export-diagnosis-293/replay-direct-1');
const node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node',python='/home/nvidia/ping/markword/.venv/bin/python';
await mkdir(work,{recursive:true});await mkdir(out,{recursive:true});
const log=(kind,data={})=>fs.appendFileSync(path.join(out,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),kind,...data})+'\n');
const report={startedAt:new Date().toISOString(),source:'Frozen278 runtime evaluated by287; complete last287 profile and backend copied without application source changes',originalReviewUnchanged:true,rounds:[],complete:false};
await cp(path.join(original,'private/fresh'),path.join(work,'backends'),{recursive:true,errorOnExist:true,force:false});
await cp(path.join(original,'private/profile-fresh'),path.join(work,'profile'),{recursive:true,errorOnExist:true,force:false,verbatimSymlinks:true,filter:src=>!['SingletonLock','SingletonCookie','SingletonSocket','DevToolsActivePort'].includes(path.basename(src))});
const servers=[];
async function start(app){
 const port=app==='atlas'?25764:25765,state=path.join(work,'backends',app);
 const env={...process.env,NODE_BINARY:node,DATA_DIR:state,KANSO_DIST_DIR:path.join(runtime,'kanso-dist'),PORT:String(port),PREVIEW_PORT:String(port+1),HOST:'127.0.0.1',APP_ORIGIN:'http://127.0.0.1:'+port,CODEX_ENABLED:'false'};
 const args=app==='atlas'?[python,path.join(runtime,'review-tools/launch-atlas.py'),'--backend-root',path.join(runtime,'atlas-source'),'--dist',path.join(runtime,'atlas-dist'),'--state',state,'--port',String(port)]:[node,path.join(runtime,'review-tools/launch-kanso.mjs'),path.join(runtime,'kanso-source')];
 const output=fs.createWriteStream(path.join(out,app+'-server.log'),{flags:'a'});
 const child=spawn(args[0],args.slice(1),{cwd:root,env,stdio:['ignore','pipe','pipe']});child.stdout.pipe(output,{end:false});child.stderr.pipe(output,{end:false});
 const exited=new Promise(r=>child.once('exit',(code,signal)=>{log('server-exit',{app,pid:child.pid,code,signal});output.end();r({code,signal});}));
 servers.push({app,child,exited});log('server-start',{app,pid:child.pid,port,args,state});
 for(let i=0;i<150;i++){try{if((await fetch('http://127.0.0.1:'+port)).ok)return;}catch{}assert(child.exitCode===null,app+' exited');await new Promise(r=>setTimeout(r,100));}
 throw Error(app+' did not start');
}
async function stopServers(){for(const s of servers.splice(0)){if(s.child.exitCode===null&&s.child.signalCode===null)s.child.kill('SIGTERM');await s.exited;}}
let browser,chrome,chromeExit;
async function startChrome(round){
 const args=['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=25920','--user-data-dir='+path.join(work,'profile'),'about:blank'];
 const err=fs.createWriteStream(path.join(out,'chrome-'+round+'.stderr.log')),stdout=fs.createWriteStream(path.join(out,'chrome-'+round+'.stdout.log'));
 chrome=spawn('/usr/bin/google-chrome',args,{stdio:['ignore','pipe','pipe']});chrome.stderr.pipe(err);chrome.stdout.pipe(stdout);
 const child=chrome;chromeExit=new Promise(r=>child.once('exit',(code,signal)=>{log('chrome-exit',{round,pid:child.pid,code,signal});r({code,signal});}));log('chrome-spawn',{round,pid:chrome.pid,args,stderrAttachedAtSpawn:true});
 let json;
 for(let i=0;i<100;i++){try{json=await(await fetch('http://127.0.0.1:25920/json/version')).json();break;}catch{}assert(chrome.exitCode===null&&chrome.signalCode===null,'Chrome exited before CDP');await new Promise(r=>setTimeout(r,100));}
 assert(json,'Chrome CDP did not start');browser=await chromium.connectOverCDP(json.webSocketDebuggerUrl);report.browser=browser.version();
}
async function stopChrome(round){
 if(browser){try{await(await browser.newBrowserCDPSession()).send('Browser.close');}catch{}browser=null;}
 if(chrome){let status=await Promise.race([chromeExit,new Promise(r=>setTimeout(()=>r(null),5000))]);if(!status){chrome.kill('SIGTERM');status=await chromeExit;}report.rounds.find(r=>r.round===round).chromeExit=status;chrome=null;}
}
async function exportApp(app,round){
 const port=app==='atlas'?25764:25765,dir=path.join(out,'round-'+round,app);await mkdir(dir,{recursive:true});
 const session=await browser.newBrowserCDPSession(),context=browser.contexts()[0];
 let began,completeResolve,completeReject;
 const completed=new Promise((r,j)=>{completeResolve=r;completeReject=j;});completed.catch(()=>{});
 session.on('Browser.downloadWillBegin',e=>{began=e;log('download-begin',{round,app,...e});});
 session.on('Browser.downloadProgress',e=>{log('download-progress',{round,app,...e});if(e.state==='completed')completeResolve(e);if(e.state==='canceled')completeReject(Error('Native download canceled'));});
 await session.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
 const page=await context.newPage();page.setDefaultTimeout(15000);await page.setViewportSize({width:1440,height:900});
 page.on('pageerror',e=>log('pageerror',{round,app,message:e.message}));
 await page.goto('http://127.0.0.1:'+port,{waitUntil:'load'});
 if(app==='atlas'){await page.getByRole('link',{name:'Data and settings',exact:true}).click();await page.getByRole('button',{name:'Create backup',exact:true}).click();}
 else{await page.getByRole('button',{name:'設定',exact:true}).click();await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();}
 let timeout;const event=await Promise.race([completed,new Promise((_,j)=>{timeout=setTimeout(()=>j(Error('No native completion within 30 seconds')),30000);}),chromeExit.then(x=>{throw Error('Chrome exited during export '+JSON.stringify(x));})]);clearTimeout(timeout);
 assert(event.filePath,'No actual completed filePath');
 const bytes=await readFile(event.filePath);assert(bytes.length>0);await page.screenshot({path:path.join(dir,'completed.png')});
 await writeFile(path.join(dir,'visible.txt'),await page.locator('body').innerText());
 const result={app,round,filePath:event.filePath,suggestedFilename:began.suggestedFilename,bytes:bytes.length,nativeCompletedEvent:event,browserAlive:chrome.exitCode===null&&chrome.signalCode===null,status:await page.getByRole('status').allTextContents()};
 log('export-completed',result);await page.close();await session.detach();return result;
}
try{
 for(const round of [1,2]){
  const row={round,exports:[]};report.rounds.push(row);await start('atlas');await start('kanso');await startChrome(round);
  for(const app of ['atlas','kanso']){row.exports.push(await exportApp(app,round));await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');}
  await stopChrome(round);await stopServers();assert.equal(row.chromeExit.code,0);assert.equal(row.chromeExit.signal,null);
 }
 report.complete=true;
}catch(error){report.failure=error.stack;log('failure',{message:error.stack});process.exitCode=1;}
finally{await stopChrome(report.rounds.at(-1)?.round);await stopServers();report.finishedAt=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({complete:report.complete,rounds:report.rounds.map(r=>({round:r.round,exports:r.exports.map(x=>({app:x.app,bytes:x.bytes,browserAlive:x.browserAlive})),chromeExit:r.chromeExit})),failure:report.failure||null}));}
