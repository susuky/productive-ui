import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import net from 'node:net';
const root=process.cwd(),E=path.join(root,'evidence/v08/release-checks/integration-318/presentation-fixes'),profile=path.join(root,'.artifacts/presentation-318-browser');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const open=port=>new Promise(r=>{const s=net.connect({host:'127.0.0.1',port});s.once('connect',()=>{s.destroy();r(true)});s.once('error',()=>r(false));s.setTimeout(200,()=>{s.destroy();r(false)});});
for(let p=26420;p<=26439;p++)if(await open(p))throw Error('Port in use '+p);
if(await fs.stat(profile).catch(()=>null))throw Error('Fresh profile already exists');
const children=[],report={controllerPid:process.pid,states:[],errors:[],failedResponses:[],blockedExternal:[]};
function start(name,cmd,args){const p=spawn(cmd,args,{cwd:root,stdio:['ignore','pipe','pipe']});const c={name,p,log:'',exit:null,signal:null};children.push(c);p.stdout.on('data',b=>c.log+=b);p.stderr.on('data',b=>c.log+=b);p.on('exit',(code,signal)=>{c.exit=code;c.signal=signal});return p;}
let browser;
try{
 start('server','python3',['-u','-m','http.server','26420','--bind','127.0.0.1','--directory','.artifacts/integration-318-exact-source/docs']);
 start('chrome','/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-component-update','--no-first-run','--no-default-browser-check','--remote-debugging-port=26421','--user-data-dir='+profile,'about:blank']);
 for(let i=0;i<100;i++){if(await open(26420)&&await open(26421))break;await pause(100);}
 browser=await chromium.connectOverCDP('http://127.0.0.1:26421');
 const context=browser.contexts()[0];
 await context.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1:26420/')||u.startsWith('data:'))return r.continue();report.blockedExternal.push(u);return r.abort()});
 for(const size of [{name:'desktop',width:1440,height:900},{name:'phone',width:390,height:844}]){
  const page=await context.newPage();await page.setViewportSize({width:size.width,height:size.height});
  page.on('pageerror',e=>report.errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)report.failedResponses.push({url:r.url(),status:r.status()})});
  await page.goto('http://127.0.0.1:26420/cases/',{waitUntil:'networkidle'});
  for(const product of ['atlas','kanso']){
   if(product==='kanso')await page.selectOption('#product-select','kanso');
   const expected=product+'-refinement'+(product==='atlas'?'314-today-':'323-')+size.name+'-normal';
   await page.waitForFunction(expected=>document.querySelector('#view-select').value===expected,expected);
   await page.locator('#after-image').evaluate(i=>i.decode());
   const state=await page.evaluate(()=>({url:location.href,product:document.querySelector('#product-select').value,view:document.querySelector('#view-select').value,options:document.querySelector('#view-select').options.length,imgsrc:document.querySelector('#after-image').getAttribute('src'),naturalWidth:document.querySelector('#after-image').naturalWidth,naturalHeight:document.querySelector('#after-image').naturalHeight,report:document.querySelector('#report-link').href,revisions:document.querySelector('#revisions').textContent,capture:document.querySelector('#capture-note').textContent}));
   state.viewport=size;state.expected=expected;state.passed=state.view===expected&&state.naturalWidth===size.width&&state.naturalHeight===size.height&&state.imgsrc.includes('/iteration-'+(product==='atlas'?'314':'323')+'/')&&!state.view.includes('200');
   if(product==='atlas'&&new URL(state.url).search)throw Error('Atlas initial URL unexpectedly has query');
   report.states.push(state);await page.screenshot({path:path.join(E,product+'-'+size.name+'.png')});
   if(!state.passed)throw Error('Default mismatch '+JSON.stringify(state));
  }
  await page.close();
 }
 report.passed=report.states.length===4&&!report.errors.length&&!report.failedResponses.length;
}catch(e){report.error=String(e);report.passed=false;}
finally{
 if(browser)await browser.close().catch(()=>{});
 for(const c of children)if(c.p.exitCode===null&&c.p.signalCode===null)c.p.kill('SIGTERM');
 for(let i=0;i<100&&children.some(c=>c.p.exitCode===null&&c.p.signalCode===null);i++)await pause(100);
 for(const c of children)await fs.writeFile(path.join(E,c.name+'.log'),c.log);
 const ports=[];for(let p=26420;p<=26439;p++)ports.push({port:p,open:await open(p)});
 report.cleanup={children:children.map(c=>({name:c.name,pid:c.p.pid,exit:c.exit,signal:c.signal,stdoutEnded:c.p.stdout.readableEnded,stderrEnded:c.p.stderr.readableEnded})),ports};
 await fs.writeFile(path.join(E,'dom-check.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
}
process.exitCode=report.passed&&report.cleanup.ports.every(p=>!p.open)?0:1;
