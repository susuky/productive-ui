import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
import vm from 'node:vm';
const root='/home/nvidia/ping/productive-ui';
const ev=root+'/evidence/v08/daily-cold-25';
const priv=root+'/.artifacts/daily-cold-25';
const context=await chromium.launchPersistentContext(priv+'/browser-profile',{headless:true,viewport:{width:1440,height:900},acceptDownloads:true});
const page=context.pages()[0] || await context.newPage();
const sandbox={fs,path,root,ev,priv,context,page,browser:context.browser(),console,setTimeout,clearTimeout,URL,Buffer,inputs:JSON.parse(await fs.readFile(ev+'/original-inputs.json','utf8'))};
sandbox.shot=async(name,p= sandbox.page)=>{await p.screenshot({path:ev+'/'+name+'.png',fullPage:false});return name+'.png';};
sandbox.dom=async(p=sandbox.page)=>p.locator('body').innerText();
const c=vm.createContext(sandbox);
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
console.log('BROWSER_READY');
for await (const line of rl) {
 if(!line.trim()) continue;
 let m;
 try { m=JSON.parse(line); if(m.close){await context.close(); console.log('BROWSER_CLOSED'); break;} const t=Date.now(); const value=await vm.runInContext('(async()=>{'+m.code+'})()',c); const record={id:m.id,status:'ok',ms:Date.now()-t,value}; await fs.appendFile(ev+'/browser-observations.jsonl',JSON.stringify(record)+'\n'); await fs.appendFile(ev+'/browser-commands.jsonl',JSON.stringify(m)+'\n');console.log(JSON.stringify(record));}
 catch(e){const record={id:m?.id,status:'error',message:e.message,stack:e.stack}; await fs.appendFile(ev+'/browser-observations.jsonl',JSON.stringify(record)+'\n');await fs.appendFile(ev+'/browser-commands.jsonl',JSON.stringify(m || {raw:line})+'\n');try{await sandbox.page.screenshot({path:ev+'/failure-'+m?.id+'.png'});}catch{} console.log(JSON.stringify(record));}
}
