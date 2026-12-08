import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
const root='/home/nvidia/ping/productive-ui';
const art=root+'/.artifacts/actual-cold-258';
const out=root+'/evidence/v08/actual-cold-258';
fs.mkdirSync(art+'/tmp',{recursive:true});
process.env.TMPDIR=art+'/tmp';
globalThis.fs=fs;
globalThis.root=root;
globalThis.art=art;
globalThis.out=out;
globalThis.contexts={};
globalThis.pages={};
globalThis.openProfile=async function(name, viewport={width:1440,height:900}) {
 const context=await chromium.launchPersistentContext(art+'/profiles/'+name,{
 headless:true,viewport,acceptDownloads:true,downloadsPath:out+'/native',
 env:{...process.env,TMPDIR:art+'/tmp'},args:['--disable-dev-shm-usage']});
 contexts[name]=context;
 const page=context.pages()[0]||await context.newPage();
 pages[name]=page;
 page.on('pageerror',error=>fs.appendFileSync(out+'/page-errors.jsonl',JSON.stringify({name,message:error.message,time:new Date().toISOString()})+'\n'));
 return page;
};
globalThis.capture=async function(page,name) {
 await page.screenshot({path:out+'/'+name+'.png',fullPage:false});
 const evidence=await page.evaluate(()=>({url:location.href,title:document.title,text:document.body.innerText,viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,controls:[...document.querySelectorAll('button,input,textarea,select,a[href]')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,200),aria:e.getAttribute('aria-label'),title:e.getAttribute('title'),type:e.getAttribute('type'),placeholder:e.getAttribute('placeholder'),value:('value'in e?e.value:undefined)}))}));
 fs.writeFileSync(out+'/'+name+'.json',JSON.stringify(evidence,null,2));
 return evidence;
};
console.log('DRIVER_READY');
const rl=readline.createInterface({input:process.stdin});
for await (const line of rl) {
 if(!line.trim())continue;
 let req;
 try {req=JSON.parse(line);const fn=Object.getPrototypeOf(async function(){}).constructor;
 const result=await new fn(req.code)();console.log(JSON.stringify({id:req.id,ok:true,result}));
 }catch(error){console.log(JSON.stringify({id:req?.id,ok:false,error:error.stack}));}
}
