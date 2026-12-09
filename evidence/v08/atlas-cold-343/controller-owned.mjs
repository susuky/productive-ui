import { createRequire } from 'node:module';
const toolModules=process.env.REVIEW_TOOLS_NODE_MODULES || new URL('./node_modules/',import.meta.url).pathname;
const { chromium }=createRequire(toolModules+'/playwright/package.json')('playwright');
import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
const own=process.env.ATLAS_REVIEW_ROOT || path.resolve(import.meta.dirname,'..');
const base=process.env.REVIEW_PROJECT_ROOT || own;
const ev=process.env.REVIEW_EVIDENCE_DIR || path.join(own,'evidence');
for(const part of ['', 'private', 'screens', 'downloads']) await fs.mkdir(path.join(ev,part),{recursive:true});
const profile=process.argv[2]||path.join(own,'profile-main');
const offline=process.argv.includes('--offline');
const context=await chromium.launchPersistentContext(profile,{executablePath:process.env.REVIEW_BROWSER_PATH||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,downloadsPath:path.join(own,'../downloads-private'),viewport:{width:1440,height:900},hasTouch:true,acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage']});
await context.setOffline(offline);
const page=context.pages()[0]||await context.newPage();
page.setDefaultTimeout(10000);
const events=[];
context.on('close',()=>events.push({type:'contextclose',time:new Date().toISOString()}));
page.on('crash',()=>events.push({type:'pagecrash',time:new Date().toISOString()}));
context.on('requestfailed',r=>{events.push({type:'requestfailed',url:r.url(),error:r.failure()?.errorText,time:new Date().toISOString()});});
context.on('response',r=>{if(r.status()>=400)events.push({type:'http',url:r.url(),status:r.status(),time:new Date().toISOString()});});
context.on('page',p=>p.setDefaultTimeout(10000));
page.on('pageerror',e=>events.push({type:'pageerror',message:e.message,time:new Date().toISOString()}));
globalThis.review={context,page,events,fs,path,base,own,ev};
console.log(JSON.stringify({ready:true,pid:process.pid,profile,offline,initialUrls:context.pages().map(p=>p.url())}));
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
let counter=0;
for await (const line of rl) {
 if(!line.trim())continue;
 const q=JSON.parse(line); counter++;
 const started=new Date().toISOString();
 try {
  if(q.stop){await fs.writeFile(path.join(ev,'private',q.eventsFile||'browser-events.json'),JSON.stringify(events,null,2));await context.close();console.log(JSON.stringify({id:q.id,closed:true}));rl.close();break;}
  const fn=new Function('review', 'return (async()=>{ const {context,page,events,fs,path,base,own,ev}=review; '+q.code+' })()');
  const value=await fn(globalThis.review);
  const receipt={id:q.id,started,finished:new Date().toISOString(),ok:true,result:value??null};
  await fs.appendFile(path.join(ev,'actions.jsonl'),JSON.stringify({id:q.id,started,finished:receipt.finished,ok:true,code:q.code,result:value??null})+String.fromCharCode(10));
  console.log(JSON.stringify(receipt));
 }catch(e){
  const failure={id:q.id,started,finished:new Date().toISOString(),ok:false,error:e.stack};
  await fs.appendFile(path.join(ev,'actions.jsonl'),JSON.stringify({...failure,code:q.code})+String.fromCharCode(10));
  console.log(JSON.stringify(failure));
 }
}
