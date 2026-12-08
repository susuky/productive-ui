import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire('/home/nvidia/ping/productive-ui/package.json');
export const { chromium } = require('playwright');
export const ROOT='/home/nvidia/ping/productive-ui';
export const BASE=path.join(ROOT,'evidence/v08/actual-cold-244');
export const CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
export async function readConfig(){return JSON.parse(await fs.readFile(path.join(ROOT,'.artifacts/actual-cold-244/runtime-config.json'),'utf8'));}
export async function save(name,value){await fs.mkdir(BASE,{recursive:true});await fs.writeFile(path.join(BASE,name),typeof value==='string'?value:JSON.stringify(value,null,2));}
export async function capture(page,name){
 await page.screenshot({path:path.join(BASE,name+'.png'),fullPage:false});
 const snapshot=await page.locator('body').ariaSnapshot();
 const dom=await page.evaluate(()=>({url:location.href,title:document.title,viewport:{w:innerWidth,h:innerHeight},bodyScrollWidth:document.body.scrollWidth,documentScrollWidth:document.documentElement.scrollWidth,text:document.body.innerText,fields:[...document.querySelectorAll('input,textarea,[contenteditable=true]')].filter(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height).map(e=>({tag:e.tagName,role:e.getAttribute('role'),type:e.getAttribute('type'),placeholder:e.getAttribute('placeholder'),ariaLabel:e.getAttribute('aria-label'),name:e.getAttribute('name'),value:e.value??e.innerText,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}}))}));
 await save(name+'.json',{snapshot,...dom});
 console.log(JSON.stringify({capture:name,url:dom.url,title:dom.title,viewport:dom.viewport}));
}
export async function withProduct(product,run,opts={}){
 const config=await readConfig();const c=config[product];if(!c)throw new Error('Missing runtime config for '+product);
 const started=[];let context;
 await fs.mkdir(BASE,{recursive:true});
 try{
  for(const s of c.services){
   const out=await fs.open(path.join(BASE,(opts.prefix||'run')+'-'+product+'-'+s.name+'.log'),'a');
   const child=spawn(s.command,s.args||[],{cwd:s.cwd,env:{...process.env,...s.env},detached:true,stdio:['ignore',out.fd,out.fd]});
   started.push({child,out});console.log(JSON.stringify({start:product,service:s.name,pid:child.pid}));
  }
  const deadline=Date.now()+90000;let ready=false;
  while(Date.now()<deadline){
   if(started.some(({child})=>child.exitCode!==null))throw new Error('Private server exited before ready');
   try{const r=await fetch(c.url);if(r.ok){ready=true;break;}}catch{}
   await new Promise(r=>setTimeout(r,400));
  }
  if(!ready)throw new Error('Private product URL not ready: '+c.url);
  context=await chromium.launchPersistentContext(c.profile,{executablePath:CHROME,headless:true,viewport:opts.viewport||{width:1440,height:960},locale:'zh-TW',timezoneId:'UTC',acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const page=context.pages()[0]||await context.newPage();page.setDefaultTimeout(12000);
  page.on('pageerror',e=>console.log(JSON.stringify({pageerror:product,message:e.message})));
  await page.goto(c.url,{waitUntil:'domcontentloaded'});await page.waitForTimeout(1500);
  await run(page,context,c);
 }finally{
  if(context){await context.close();console.log(JSON.stringify({closed:product,component:'entire persistent browser'}));}
  for(const {child,out} of started.reverse()){
   if(child.pid&&child.exitCode===null){try{process.kill(-child.pid,'SIGTERM');}catch{};await Promise.race([new Promise(r=>child.once('exit',r)),new Promise(r=>setTimeout(r,4000))]);if(child.exitCode===null){try{process.kill(-child.pid,'SIGKILL');}catch{}}}
   await out.close();console.log(JSON.stringify({closed:product,component:'owned server',pid:child.pid,exitCode:child.exitCode}));
  }
 }
}
