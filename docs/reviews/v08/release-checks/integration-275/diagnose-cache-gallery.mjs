import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui',DOCS=path.join(ROOT,'docs');
const OUT=path.join(ROOT,'evidence/v08/release-checks/integration-275/cache-gallery-diagnostic');
const {chromium}=createRequire(ROOT+'/package.json')('playwright');
const targets=[{name:'cache-update',url:'/reviews/v08/release-checks/integration-275/cache-upgrade/',images:6}];
const mime={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const results=[];let server,browser;
try{
 await fs.mkdir(OUT,{recursive:true});
 server=http.createServer(async(req,res)=>{try{let p=path.resolve(DOCS,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(p!==DOCS&&!p.startsWith(DOCS+'/'))throw Error('path');if((await fs.stat(p)).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(p));}catch{res.statusCode=404;res.end('Not found')}});
 await new Promise(resolve=>server.listen(25493,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const target of targets){
  for(const [width,height] of [[1440,960],[390,844],[320,568]]){
   const context=await browser.newContext({viewport:{width,height},locale:'en-US'}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
   await page.goto('http://127.0.0.1:25493'+target.url,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   for(const img of await page.locator('img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());}
   const images=await page.locator('img').evaluateAll(a=>a.map(i=>({source:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight,attributeWidth:+i.getAttribute('width'),attributeHeight:+i.getAttribute('height')})));
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
   const metadata=await page.evaluate(()=>({robots:document.querySelector('meta[name="robots"]')?.content,canonical:document.querySelector('link[rel="canonical"]')?.href}));
   assert.equal(images.length,target.images);
   for(const i of images){assert.ok(i.width>0&&i.height>0);if(i.attributeWidth)assert.equal(i.width,i.attributeWidth);if(i.attributeHeight)assert.equal(i.height,i.attributeHeight);}
   const outside=await page.evaluate(()=>[...document.querySelectorAll('main *')].map(el=>({tag:el.tagName,id:el.id,class:el.className,text:el.textContent.slice(0,80),left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,width:el.getBoundingClientRect().width})).filter(r=>r.left<0||r.right>innerWidth));results.push({width,overflow,outside});assert.deepEqual(errors,[]);assert.match(metadata.robots,/noindex/);
   await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(OUT,target.name+'-'+width+'.png')});
   results.push({page:target.name,width,height,overflow,images,metadata,errors});await context.close();
  }
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),page=await context.newPage();
  await page.goto('http://127.0.0.1:25493'+target.url);
  assert.equal(await page.locator('img').count(),target.images);
  results.push({page:target.name,javaScriptDisabled:true,images:target.images});await context.close();
 }
 await fs.writeFile(path.join(OUT,'results.json'),JSON.stringify({complete:true,results},null,2)+'\n');
 console.log(JSON.stringify({complete:true,pages:1,viewports:3,javaScriptDisabled:true}));
}finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
