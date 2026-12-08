import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui',DOCS=path.join(ROOT,'docs');
const OUT=path.join(ROOT,'evidence/v08/release-checks/integration-251/presentation-current-2');
const require=createRequire(ROOT+'/package.json'),{chromium}=require('playwright');
const mime={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'};
const routes=[['comparison','/reviews/v08/ordinary-refinement-246/'],['material','/reviews/v08/material-refinement-249/'],['work','/work/'],['evidence','/evidence/'],['cases','/cases/'],['home','/']];
const results=[];let server,browser;
try{
 await fs.mkdir(OUT,{recursive:true});
 server=http.createServer(async(req,res)=>{try{let p=path.resolve(DOCS,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(p!==DOCS&&!p.startsWith(DOCS+'/'))throw Error('path');if((await fs.stat(p)).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(p));}catch{res.statusCode=404;res.end('Not found')}});
 await new Promise(resolve=>server.listen(25120,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [1440,390])for(const [name,route] of routes){
  const context=await browser.newContext({viewport:{width,height:960},locale:'en-US'}),page=await context.newPage(),pageErrors=[],httpErrors=[];
  page.on('pageerror',error=>pageErrors.push(error.message));page.on('response',response=>{if(response.status()>=400)httpErrors.push({url:response.url(),status:response.status()})});
  await page.goto('http://127.0.0.1:25120'+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  for(const img of await page.locator('img').all()){if(await img.isVisible()){await img.scrollIntoViewIfNeeded();await img.evaluate(node=>node.decode());}}
  await page.evaluate(()=>window.scrollTo(0,0));
  const observation=await page.evaluate(()=>({title:document.title,overflow:document.documentElement.scrollWidth>innerWidth,brokenImages:[...document.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}));
  if(name==='comparison'||name==='material'){
   assert.equal(await page.locator('.pair').count(),name==='material'?8:18);
   observation.originalImages=await page.locator('.pair img').evaluateAll(imgs=>imgs.map(i=>({width:i.naturalWidth,height:i.naturalHeight,attributeWidth:+i.getAttribute('width'),attributeHeight:+i.getAttribute('height')})));
   for(const image of observation.originalImages){assert.equal(image.width,image.attributeWidth);assert.equal(image.height,image.attributeHeight);}
  }
  if(name==='work'){assert.equal(await page.locator('.work-card').count(),13);}
  if(name==='evidence'){assert.match(await page.locator('#current-products').innerText(),/500 matched pairs/);assert.equal(await page.locator('#current-reviews tbody tr').count(),8);}
  if(name==='cases'){await page.locator('#after-image').evaluate(node=>node.decode());assert.match(await page.locator('#after-image').getAttribute('src'),/iteration-248/);await page.screenshot({path:path.join(OUT,'atlas-case-'+width+'.png')});await page.locator('#product-select').selectOption('kanso');await page.locator('#after-image').evaluate(node=>node.decode());assert.match(await page.locator('#after-image').getAttribute('src'),/iteration-255/);}
  await page.screenshot({path:path.join(OUT,name+'-'+width+'.png')});
  results.push({name,route,width,height:960,observation,pageErrors,httpErrors});
  assert.equal(observation.overflow,false,name+' overflow');assert.deepEqual(observation.brokenImages,[]);assert.deepEqual(pageErrors,[]);assert.deepEqual(httpErrors,[]);
  await context.close();
 }
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),page=await context.newPage();
 await page.goto('http://127.0.0.1:25120/reviews/v08/ordinary-refinement-246/');
 assert.equal(await page.locator('.pair img').count(),36);assert.match(await page.locator('main').innerText(),/925 checks/);
 results.push({name:'comparison',javaScript:false,originalImages:36});await context.close();
 await fs.writeFile(path.join(OUT,'results.json'),JSON.stringify({complete:true,results},null,2)+'\n');
 console.log(JSON.stringify({complete:true,renderedRoutes:12,initialHtmlChecks:1,nativePairs:26}));
}finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
