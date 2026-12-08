import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui';
const BASE=ROOT+'/docs/reviews/v08/ordinary-polish-267/source/docs';
const PRE=ROOT+'/evidence/v08/release-checks/integration-273/before267/docs';
const OUT=ROOT+'/evidence/v08/release-checks/integration-275/cache-upgrade-book-offline';
const WORK=ROOT+'/.artifacts/release-integration-275/cache-upgrade-book-offline';
const APP='/studies/plain-brief-bookshop/refinement-18/';
const {chromium}=createRequire(ROOT+'/package.json')('playwright');
let phase='before',browser,server;
const requests=[],observations=[],errors=[];
const exists=async p=>{try{return (await fs.stat(p)).isFile();}catch{return false;}};
const input=ROOT+'/evidence/v08/ordinary-polish-267/inputs/bookshop-all.json';
const oldJs=await fs.readFile(PRE+APP+'app.js','utf8'),newJs=await fs.readFile(BASE+APP+'app.js','utf8');
const currentSw=await fs.readFile(BASE+APP+'sw.js','utf8');
const correctedSw=currentSw.replace('polish267-drafts','polish267-drafts-refresh275').replace('c.addAll(FILES)','c.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))');
assert.notEqual(currentSw,correctedSw);
const state=page=>page.evaluate(()=>new Promise((resolve,reject)=>{
 const open=indexedDB.open('yebian-bookshop.v1',1);
 open.onsuccess=()=>{const db=open.result,tx=db.transaction('workspace'),request=tx.objectStore('workspace').get('current');request.onsuccess=()=>{resolve(request.result);db.close();};request.onerror=()=>reject(String(request.error));};open.onerror=()=>reject(String(open.error));
}));
try{
 await fs.mkdir(OUT,{recursive:true});await fs.mkdir(WORK,{recursive:true});
 server=http.createServer(async(req,res)=>{
  try{
   let pathname=decodeURIComponent(new URL(req.url,'http://local').pathname);
   if(pathname.endsWith('/'))pathname+='index.html';
   const relative=pathname.slice(1),latest=path.resolve(BASE,relative);
   if(!latest.startsWith(BASE+'/'))throw Error('Path');
   let file=latest;
   if(phase==='before'&&await exists(PRE+'/'+relative))file=PRE+'/'+relative;
   const body=phase==='corrected'&&pathname===APP+'sw.js'?Buffer.from(correctedSw):await fs.readFile(file);
   const sw=pathname===APP+'sw.js';
   res.setHeader('Cache-Control',sw?'no-cache':'max-age=600');
   res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(pathname)]||'application/octet-stream'));
   requests.push({phase,path:pathname,cacheControl:sw?'no-cache':'max-age=600',bytes:body.length,time:new Date().toISOString()});
   res.end(body);
  }catch(e){res.statusCode=404;res.end('Not found');errors.push({phase,request:req.url,error:String(e)});}
 });
 await new Promise(resolve=>server.listen(25494,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-TW'}),page=await context.newPage();
 page.on('pageerror',e=>errors.push({phase,pageerror:e.message}));
 await page.goto('http://127.0.0.1:25494'+APP,{waitUntil:'networkidle'});
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.reload({waitUntil:'networkidle'});
 await page.getByRole('button',{name:'書目管理',exact:true}).click();
 await page.getByRole('button',{name:'資料與移轉',exact:true}).click();
 await page.locator('#backupFile').setInputFiles(input);
 await page.getByRole('button',{name:'匯入並取代',exact:true}).click();
 await page.getByText('資料已匯入。書目、預留與草稿都已接續。',{exact:true}).waitFor();
 await page.getByRole('button',{name:'完成',exact:true}).click();
 await page.getByRole('button',{name:'書目管理',exact:true}).click();
 const inputData=JSON.parse(await fs.readFile(input,'utf8')).data;
 const original=await state(page);
 for(const key of Object.keys(inputData))assert.deepEqual(original[key],inputData[key],key);
 const observe=async label=>{
  const loaded=page.waitForResponse(r=>new URL(r.url()).pathname===APP+'app.js');
  await page.reload({waitUntil:'networkidle'});
  const response=await loaded,text=await response.text();
  await page.getByRole('button',{name:'書目管理',exact:true}).click();
  const snapshot=await state(page);
  for(const key of Object.keys(inputData))assert.deepEqual(snapshot[key],inputData[key],label+' '+key);
  const row={label,phase,loadedOriginalSource:text===oldJs,loadedCurrentSource:text===newJs,fromServiceWorker:response.fromServiceWorker(),managerAction:await page.locator('.management-heading [data-action="edit-book"]').innerText(),cacheNames:await page.evaluate(()=>caches.keys()),originalBusinessDataEqual:true,books:snapshot.books.length,reservations:snapshot.reservations.length};
  await fs.writeFile(path.join(OUT,label+'-workspace.json'),JSON.stringify(snapshot,null,2)+'\n');
  await page.screenshot({path:path.join(OUT,label+'.png'),fullPage:true});
  observations.push(row);console.log(JSON.stringify(row));
 };
 await observe('before-upgrade');
 const update=async()=>page.evaluate(async()=>{
  const registration=await navigator.serviceWorker.getRegistration();
  const changed=new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Controller change timeout')),30000);
   navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});
  });
  await registration.update();await changed;
 });
 phase='published267';await update();await observe('published267-upgrade');
 const reproduced=observations.at(-1).loadedOriginalSource;
 if(reproduced){
  phase='corrected';await update();await observe('corrected-upgrade');
  assert.equal(observations.at(-1).loadedCurrentSource,true); await context.setOffline(true); await observe('corrected-offline'); assert.equal(observations.at(-1).loadedCurrentSource,true);
  await fs.writeFile(path.join(OUT,'corrected-sw.js'),correctedSw);
 }
 await context.close();
 await fs.writeFile(path.join(OUT,'results.json'),JSON.stringify({complete:true,cacheHeaderFromPublishedSite:'max-age=600',nativeBusinessImport:true,reproduced,observations,errors,requests},null,2)+'\n');
 console.log(JSON.stringify({complete:true,reproduced,errors}));
} catch(error){
 await fs.writeFile(path.join(OUT,'failure.json'),JSON.stringify({phase,error:String(error),stack:error.stack,observations,requests,errors},null,2)+'\n');throw error;
}finally{
 if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));
}
