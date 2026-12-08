import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui';
const OUT=ROOT+'/evidence/v08/release-checks/integration-275/cache-upgrade-remaining';
const {chromium}=createRequire(ROOT+'/package.json')('playwright');
const configurations=[
 {name:'manri',app:'/studies/plain-brief-photography/',before:ROOT+'/evidence/v08/release-checks/integration-273/before267/docs',input:ROOT+'/evidence/v08/ordinary-polish-267/inputs/manri-tracking.json',storage:'manri.studio.v1',route:'#studio',inputSelector:'#studio-import-file',confirm:'#studio-confirm-import',dialog:'#studio-import-dialog',cacheSuffix:'-refresh275',keys:['inquiries','drafts']},
 {name:'morrow',app:'/studies/morrow-press/',before:ROOT+'/docs/reviews/v08/ordinary-refinement-265/source/before/docs',input:ROOT+'/evidence/v08/ordinary-refinement-265/inputs/morrow-workspace.json',storage:'morrow-press-v1',route:'',inputSelector:'#import-file',confirm:'#confirm-import',dialog:'#import-dialog',cacheSuffix:'-refresh275',keys:['jobs','drafts','artworks']}
];
const exists=async p=>{try{return(await fs.stat(p)).isFile();}catch{return false;}};
const all=[];
for(const conf of configurations){
 const out=OUT+'/'+conf.name;await fs.mkdir(out,{recursive:true});
 let phase='before',browser,server;const requests=[],errors=[],observations=[];
 const oldJs=await fs.readFile(conf.before+conf.app+'app.js','utf8');
 const newJs=await fs.readFile(ROOT+'/docs'+conf.app+'app.js','utf8');
 const sw=await fs.readFile(ROOT+'/docs'+conf.app+'sw.js','utf8');
 const correctedSw=sw.replace(/(const CACHE=')([^']+)(')/,(_,a,b,c)=>a+b+conf.cacheSuffix+c).replace('c.addAll(FILES)','c.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))');
 assert.notEqual(sw,correctedSw);
 if(conf.name==='manri'){const found=newJs.match(/const STUDIO_KEY\s*=\s*'([^']+)'/);assert.ok(found);conf.storage=found[1];}
 try{
  server=http.createServer(async(req,res)=>{
   try{
    let pathname=decodeURIComponent(new URL(req.url,'http://local').pathname);
    if(pathname.endsWith('/'))pathname+='index.html';
    let file=path.resolve(ROOT+'/docs','.'+pathname);
    if(!file.startsWith(ROOT+'/docs/'))throw Error('Path');
    if(phase==='before'&&await exists(conf.before+pathname))file=conf.before+pathname;
    const body=phase==='corrected'&&pathname===conf.app+'sw.js'?Buffer.from(correctedSw):await fs.readFile(file);
    res.setHeader('Cache-Control',pathname===conf.app+'sw.js'?'no-cache':'max-age=600');
    res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(pathname)]||'application/octet-stream'));
    requests.push({phase,path:pathname,bytes:body.length,time:new Date().toISOString()});res.end(body);
   }catch(e){res.statusCode=404;res.end('Not found');errors.push({phase,path:req.url,error:String(e)});}
  });
  await new Promise(resolve=>server.listen(25495,'127.0.0.1',resolve));
  browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
  const context=await browser.newContext({viewport:{width:1440,height:900},locale:conf.name==='manri'?'zh-TW':'en-US'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push({phase,pageerror:e.message}));
  await page.goto('http://127.0.0.1:25495'+conf.app+conf.route,{waitUntil:'networkidle'});
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload({waitUntil:'networkidle'});
  await page.locator(conf.inputSelector).setInputFiles(conf.input);
  await page.locator(conf.confirm).click();
  await page.waitForFunction(selector=>!document.querySelector(selector).open,conf.dialog);
  const input=JSON.parse(await fs.readFile(conf.input,'utf8'));
  const observe=async label=>{
   const loaded=page.waitForResponse(r=>new URL(r.url()).pathname===conf.app+'app.js');
   await page.reload({waitUntil:'networkidle'});
   const response=await loaded,body=await response.text();
   const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),conf.storage);
   assert.ok(stored);
   for(const key of conf.keys)assert.deepEqual(stored[key],input[key],conf.name+' '+label+' '+key);
   const row={label,phase,loadedOriginalSource:body===oldJs,loadedCurrentSource:body===newJs,fromServiceWorker:response.fromServiceWorker(),cacheNames:await page.evaluate(()=>caches.keys()),online:await page.evaluate(()=>navigator.onLine),completeBusinessContentEqual:true};
   await fs.writeFile(out+'/'+label+'-workspace.json',JSON.stringify(stored,null,2)+'\n');
   await page.screenshot({path:out+'/'+label+'.png',fullPage:true});observations.push(row);console.log(JSON.stringify({product:conf.name,...row}));
  };
  const update=async()=>page.evaluate(async()=>{
   const registration=await navigator.serviceWorker.getRegistration();
   const changed=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Controller change timeout')),30000);navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});});
   await registration.update();await changed;
  });
  await observe('before-upgrade');
  phase='published';await update();await observe('published-upgrade');
  const reproduced=observations.at(-1).loadedOriginalSource;
  if(reproduced){
   phase='corrected';await update();await observe('corrected-upgrade');
   assert.equal(observations.at(-1).loadedCurrentSource,true);
   await context.setOffline(true);await observe('corrected-offline');
   assert.equal(observations.at(-1).loadedCurrentSource,true);assert.equal(observations.at(-1).online,false);
   await fs.writeFile(out+'/corrected-sw.js',correctedSw);
  }
  const result={complete:true,product:conf.name,reproduced,nativeImport:true,observations,errors,requests};
  await fs.writeFile(out+'/results.json',JSON.stringify(result,null,2)+'\n');all.push(result);await context.close();
 }catch(error){await fs.writeFile(out+'/failure.json',JSON.stringify({phase,error:String(error),stack:error.stack,observations,requests,errors},null,2)+'\n');throw error;}
 finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
}
await fs.writeFile(OUT+'/results.json',JSON.stringify({complete:true,products:all.map(({requests,...rest})=>rest)},null,2)+'\n');
console.log(JSON.stringify({complete:true,products:all.map(x=>({product:x.product,reproduced:x.reproduced,errors:x.errors}))}));
