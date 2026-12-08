import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui',DOCS=ROOT+'/docs',OUT=ROOT+'/evidence/v08/release-checks/integration-275/status-sealed279-qualified-2';
const {chromium}=createRequire(ROOT+'/package.json')('playwright');
const results=[];let server,browser;
try{
 await fs.mkdir(OUT,{recursive:true});
 server=http.createServer(async(req,res)=>{try{let p=path.resolve(DOCS,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(p!==DOCS&&!p.startsWith(DOCS+'/'))throw Error('path');if((await fs.stat(p)).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(p));}catch{res.statusCode=404;res.end('Not found')}});
 await new Promise(r=>server.listen(25491,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const [width,height] of [[1440,1000],[390,844],[320,740]]){
  const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  await page.goto('http://127.0.0.1:25491/evidence/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  const latest=page.locator('#refinement-262-267');assert.match(await latest.innerText(),/38 new native pairs/);assert.match(await latest.innerText(),/Bookshop draft ownership repaired/);const current=page.locator('#reviews-264-279');assert.equal(await current.locator('tbody tr').count(),8);assert.match(await current.innerText(),/Kanso262 · cold264/);assert.match(await current.innerText(),/95\/100/);assert.match(await current.innerText(),/Morrow277 · cold279/);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);assert.deepEqual(errors,[]);
  await current.scrollIntoViewIfNeeded();await page.screenshot({path:OUT+'/reviews-'+width+'.png'});results.push({width,height,rows:8,overflow,errors});await context.close();
 }
 await fs.writeFile(OUT+'/results.json',JSON.stringify({complete:true,results},null,2)+'\n');console.log(JSON.stringify({complete:true,viewports:3,reviewRows:8}));
}finally{if(browser)await browser.close();if(server)await new Promise(r=>server.close(r))}
