import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import net from 'node:net';

const root=process.cwd(), W=path.join(root,'.artifacts/integration-318-exact-source');
const E=path.join(root,'evidence/v08/release-checks/integration-318/pages-archives');
const mode=process.argv[2]||'browser';
const A=path.join(root,'.artifacts/pages-archives-318-'+mode);
const site=path.join(root,'.artifacts/pages-archives-318-site-final');
const summary=JSON.parse(await fs.readFile(path.join(E,'candidate-final-build-summary.json'),'utf8'));
const rawPrefix='https://raw.githubusercontent.com/susuky/productive-ui/'+summary.revision+'/';
const local='http://127.0.0.1:26420/';
const profile=path.join(A,'profile');
await fs.mkdir(A,{recursive:true});
const exists=async p=>!!(await fs.stat(p).catch(()=>null));
if(await exists(profile))throw Error('Replay profile already exists');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const portOpen=port=>new Promise(resolve=>{const s=net.connect({host:'127.0.0.1',port});s.once('connect',()=>{s.destroy();resolve(true)});s.once('error',()=>resolve(false));s.setTimeout(300,()=>{s.destroy();resolve(false)});});
for(let port=26420;port<=26439;port++)if(await portOpen(port))throw Error('Owned range in use: '+port);
const logs={},children=[],report={started:new Date().toISOString(),revision:summary.revision,method:'Installed Chrome CDP against built Pages. Exact raw revision URLs intercepted and served directly from the same frozen source bytes; no outbound GitHub/network request. Native source remains unchanged.',pages:[],rawRequests:[],blockedExternal:[],failedResponses:[],pageErrors:[],downloads:[]};
let browser,context;
function child(name,cmd,args){
 const p=spawn(cmd,args,{cwd:root,stdio:['ignore','pipe','pipe']});children.push({name,p,exit:null,signal:null});logs[name]='';
 p.stdout.on('data',b=>logs[name]+=b);p.stderr.on('data',b=>logs[name]+=b);
 p.on('exit',(code,signal)=>{const c=children.find(x=>x.p===p);c.exit=code;c.signal=signal;});
 return p;
}
async function settledImages(page){
 await page.locator('img').evaluateAll(imgs=>imgs.forEach(i=>i.loading='eager'));
 await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete),{},{timeout:20000}).catch(()=>{});
 return await page.locator('img').evaluateAll(imgs=>imgs.map(i=>({src:i.currentSrc||i.src,width:i.naturalWidth,height:i.naturalHeight,complete:i.complete})));
}
async function runPage(name,route,action){
 const page=await context.newPage(); await page.setViewportSize({width:1440,height:900});
 page.on('pageerror',e=>report.pageErrors.push({page:name,message:String(e)}));
 const item={name,route};
 try{
  await page.goto(local+route,{waitUntil:'networkidle',timeout:30000});
  item.title=await page.title();item.initialImages=await settledImages(page);
  if(action)await action(page,item);
  item.finalImages=await settledImages(page);
  item.brokenImages=item.finalImages.filter(i=>!i.complete||!i.width);
  await page.screenshot({path:path.join(E,name+'.png')});
  item.passed=item.brokenImages.length===0;
 }catch(e){item.error=String(e);item.passed=false;}
 report.pages.push(item);await fs.writeFile(path.join(E,mode+'-replay-progress.json'),JSON.stringify(report,null,2));await page.close();
 console.log(JSON.stringify({page:name,passed:item.passed,initialImages:item.initialImages?.length,finalImages:item.finalImages?.length,error:item.error}));
}
async function chooseLast(page,item,selector){
 item.selections=[];
 for(const select of await page.locator(selector).all()){
  const options=await select.locator('option').evaluateAll(xs=>xs.filter(x=>!x.disabled&&x.value).map(x=>({value:x.value,text:x.textContent})));
  if(options.length){const choice=options.at(-1);await select.selectOption(choice.value);item.selections.push(choice);await wait(100);}
 }
}
try{
 child('server','python3',['-u','-m','http.server','26420','--bind','127.0.0.1','--directory',site]);
 const chrome=child('chrome','/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-component-update','--no-first-run','--no-default-browser-check','--remote-debugging-port=26421','--user-data-dir='+profile,'about:blank']);
 for(let i=0;i<100;i++){if(await portOpen(26421)&&await portOpen(26420))break;await wait(100);}
 browser=await chromium.connectOverCDP('http://127.0.0.1:26421');
 context=browser.contexts()[0];
 await context.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(rawPrefix)){
   const parsed=new URL(url), rel=decodeURIComponent(parsed.pathname.split('/'+summary.revision+'/')[1]||'');
   const file=path.resolve(W,rel);
   if(!file.startsWith(W+path.sep)){await route.abort();return;}
   try{
    const body=await fs.readFile(file),ext=path.extname(file).toLowerCase();
    const type=({'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.json':'application/json','.jsonl':'application/x-ndjson','.zip':'application/zip','.log':'text/plain'})[ext]||'application/octet-stream';
    report.rawRequests.push({url,relative:rel,bytes:body.length,status:200});
    await route.fulfill({status:200,contentType:type,headers:{'access-control-allow-origin':'*'},body});
   }catch(e){report.rawRequests.push({url,relative:rel,status:404,error:String(e)});await route.fulfill({status:404,body:'missing source'});}
  }else if(url.startsWith(local)||url.startsWith('data:')||url==='about:blank')await route.continue();
  else{report.blockedExternal.push(url);await route.abort();}
 });
 context.on('response',r=>{if(r.status()>=400)report.failedResponses.push({url:r.url(),status:r.status()});});
 await runPage('static-shoe-gallery','reviews/v08/cue-shoe-refinement-310/gallery-shoe/index.html',async(page,item)=>{
  const link=page.locator('a[href^="https://raw.githubusercontent.com/"][href*="shoe-final-native-"][href*=".json"]').first();
  if(!await link.count())throw Error('No archived native export link');
  if(await link.count()){
   const url=await link.getAttribute('href');
   const result=await page.evaluate(async url=>{const r=await fetch(url);const text=await r.text();const data=JSON.parse(text);return {url,status:r.status,bytes:new TextEncoder().encode(text).length,keys:Object.keys(data)};},url);
   report.downloads.push(result);
  }
  item.fullOriginalLink=await page.locator('a[href*=".png"]').first().getAttribute('href');
  const original=await context.newPage();
  await original.goto(item.fullOriginalLink,{waitUntil:'networkidle'});
  item.fullOriginalOpen=await original.locator('img').evaluate(i=>({src:i.src,width:i.naturalWidth,height:i.naturalHeight,complete:i.complete}));
  if(!item.fullOriginalOpen.complete||!item.fullOriginalOpen.width)throw Error('Full original did not decode');
  await original.close();
 });
 if(mode==='final')await runPage('final-dynamic-directory','reviews/v08/daily-visual-26/compare.html',async(page,item)=>chooseLast(page,item,'select'));
 if(mode!=='native'&&mode!=='final'){
 await runPage('static-cue-gallery','reviews/v08/cue-shoe-refinement-310/gallery-cue/index.html');
 await runPage('dynamic-local-pairs','reviews/v08/ordinary-cold-22-followup/comparison-gallery.html',async(page,item)=>chooseLast(page,item,'select'));
 await runPage('dynamic-evidence-directory','reviews/v08/daily-visual-26/compare.html',async(page,item)=>chooseLast(page,item,'select'));
 await runPage('dynamic-comparison-matrix','reviews/v08/ordinary-refinement-30/comparison.html',async(page,item)=>chooseLast(page,item,'select'));
 await runPage('dynamic-data-case','reviews/v08/ordinary-refinement-276/index.html',async(page,item)=>{
  item.clicks=[];
  for(const section of await page.locator('[data-product]').all()){
   const button=section.locator('[data-case]').last();
   if(await button.count()){await button.click();item.clicks.push(await button.textContent());}
  }
 });
 }
 report.passed=report.pages.every(p=>p.passed)&&report.rawRequests.every(r=>r.status===200)&&!report.failedResponses.length&&!report.pageErrors.length;
}catch(e){report.error=String(e);report.passed=false;console.error(e);}
finally{
 if(browser)await browser.close().catch(e=>{report.browserCloseError=String(e)});
 for(const c of children)if(c.p.exitCode===null&&c.p.signalCode===null)c.p.kill('SIGTERM');
 for(let i=0;i<100&&children.some(c=>c.p.exitCode===null&&c.p.signalCode===null);i++)await wait(100);
 for(const c of children){await fs.writeFile(path.join(E,mode+'-'+c.name+'.log'),logs[c.name]||'');}
 const ports=[];for(let port=26420;port<=26439;port++)ports.push({port,open:await portOpen(port)});
 const ownChrome=[];
 for(const name of await fs.readdir('/proc')){
  if(!/^\d+$/.test(name))continue;
  try{const cmd=await fs.readFile('/proc/'+name+'/cmdline','utf8');if(cmd.includes(profile))ownChrome.push({pid:Number(name),cmd:cmd.replaceAll('\0',' ')});}catch{}
 }
 report.finished=new Date().toISOString();
 report.cleanup={children:children.map(c=>({name:c.name,pid:c.p.pid,exit:c.exit,signal:c.signal,stdoutEnded:c.p.stdout.readableEnded,stderrEnded:c.p.stderr.readableEnded})),ports,remainingChrome:ownChrome};
 await fs.writeFile(path.join(E,mode+'-replay.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({passed:report.passed,pages:report.pages.length,rawRequests:report.rawRequests.length,failedResponses:report.failedResponses,pageErrors:report.pageErrors,blockedExternal:report.blockedExternal.length,cleanup:report.cleanup}));
}
process.exitCode=report.passed&&report.cleanup.ports.every(p=>!p.open)&&!report.cleanup.remainingChrome.length?0:1;
