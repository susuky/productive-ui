import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {capture,BASE,EVIDENCE,ROOT} from './harness.mjs';
const require=createRequire(ROOT+'/package.json'),{chromium}=require('playwright');
const PKG=BASE+'/installed-package/skills/productive-ui',OUT=BASE+'/skill-exercise';
const {auditInterface}=await import(PKG+'/scripts/audit-interface.mjs');
const profile=BASE+'/profile/skill-refined-pickup';
const launch=()=>chromium.launchPersistentContext(profile,{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:1440,height:960},locale:'zh-TW'});
const base='http://127.0.0.1:24920';
const url=base+'/variant-refined/index.html';
let server,context;
const measurements=[];
async function measure(page,variant,viewport){
 const data=await page.evaluate(()=>{
  const box=selector=>{const node=document.querySelector(selector);if(!node)return null;const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
  return {firstRecord:box('.pui-record'),detail:box('.pui-detail, #edit'),action:box('#collect, #edit button[type="submit"]'),pageWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,viewportHeight:innerHeight};
 });
 measurements.push({variant,viewport,...data});console.log(JSON.stringify({measurement:{variant,viewport,...data}}));
}
async function audit(page,tag){
 const result=await page.evaluate(auditInterface,{root:'body'});
 fs.writeFileSync(EVIDENCE+'/skill/'+tag+'-audit.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify({audit:tag,findings:result.findings,manual:result.manual}));
}
try{
 const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
 server=http.createServer((req,res)=>{
  let file=path.join(OUT,decodeURIComponent(new URL(req.url,base).pathname));
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  fs.readFile(file,(error,data)=>{if(error){res.statusCode=404;res.end('Not found');return}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(data)});
 });
 await new Promise(resolve=>server.listen(24920,'127.0.0.1',resolve));
 context=await launch();
 let page=context.pages()[0]||await context.newPage();
 for(const [name,width,height] of [['desktop',1440,960],['mobile',390,844]]){
  await page.setViewportSize({width,height});
  await page.goto(base+'/variant-split/material-preview.html',{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);await measure(page,'generated-split',name);
  await page.goto(url,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  await capture(page,'skill-refined','01-'+name);
  await measure(page,'refined',name);await audit(page,'refined-'+name);
 }
 await page.setViewportSize({width:1440,height:960});
 await page.goto(url,{waitUntil:'networkidle'});
 for(let i=0;i<3;i++)await page.keyboard.press('Tab');
 const focusBefore=await page.evaluate(()=>({tag:document.activeElement.tagName,text:document.activeElement.textContent}));
 console.log(JSON.stringify({keyboardBeforeEnter:focusBefore}));
 assert.match(focusBefore.text,/張祐寧/);
 await page.keyboard.press('Enter');
 assert.equal(await page.locator('#book').innerText(),'把日子摺成一頁');
 assert.equal(await page.locator('#price').innerText(),'NT$380');
 await capture(page,'skill-refined','02-keyboard-selected');
 await page.getByRole('button',{name:/林以安 · 沿著河/}).click();
 await page.getByRole('button',{name:'記為已取',exact:true}).click();
 assert.equal(await page.locator('#state').innerText(),'已取書');
 assert.equal(await page.locator('#counts').innerText(),'待取 1 · 已取 2');
 await capture(page,'skill-refined','03-collected');
 await page.getByRole('button',{name:'復原',exact:true}).click();
 assert.equal(await page.locator('#state').innerText(),'待取書');
 console.log(JSON.stringify({undoState:await page.locator('#state').innerText(),focus:await page.evaluate(()=>document.activeElement.textContent)}));
 await page.keyboard.press('Enter');
 assert.equal(await page.locator('#state').innerText(),'已取書');
 await capture(page,'skill-refined','04-keyboard-collected');
 await context.close();context=null;
 context=await launch();page=context.pages()[0]||await context.newPage();
 await page.setViewportSize({width:390,height:844});
 await page.goto(url,{waitUntil:'networkidle'});
 assert.equal(await page.locator('#customer').innerText(),'林以安');
 assert.equal(await page.locator('#state').innerText(),'已取書');
 assert.equal(await page.locator('#counts').innerText(),'待取 1 · 已取 2');
 await capture(page,'skill-refined','05-mobile-reopened');
 await page.getByRole('button',{name:/張祐寧 · 把日子/}).click();
 assert.equal(await page.locator('#phone').innerText(),'0988123456');
 await capture(page,'skill-refined','06-mobile-other-record');
 await audit(page,'refined-mobile-reopened');
 fs.writeFileSync(EVIDENCE+'/skill/refinement-measurements.json',JSON.stringify(measurements,null,2));
 console.log(JSON.stringify({completed:true,keyboardSelection:true,collect:true,undo:true,keyboardRecollect:true,sameProfileReopen:true}));
}finally{
 if(context)await context.close();
 if(server)await new Promise(resolve=>server.close(resolve));
}
