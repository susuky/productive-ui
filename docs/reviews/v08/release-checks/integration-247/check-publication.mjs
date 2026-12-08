import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui',DOCS=path.join(ROOT,'docs'),OUT=process.env.PUI_PUBLICATION_OUT||path.join(ROOT,'evidence/v08/release-checks/integration-247/presentation');
const require=createRequire(ROOT+'/package.json'),{chromium}=require('playwright');
const mime={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain'};
const routes=[['work','/work/'],['cases','/cases/'],['borrowed','/studies/borrowed-workshop/candidate-v2/'],['borrowed-comparison','/reviews/v08/borrowed-evolution-243/'],['evidence','/evidence/']];
const requested=process.env.PUI_PUBLICATION_ROUTES;
const results=[];let server,browser;
try{
 await fs.mkdir(OUT,{recursive:true});
 server=http.createServer(async(req,res)=>{try{let p=path.resolve(DOCS,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!p.startsWith(DOCS+'/'))throw Error('path');if((await fs.stat(p)).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(p));}catch{res.statusCode=404;res.end('Not found')}});
 await new Promise(resolve=>server.listen(24924,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [1440,390])for(const [name,route] of routes.filter(([name])=>!requested||name===requested)){
  const context=await browser.newContext({viewport:{width,height:960},locale:'en-US'}),page=await context.newPage(),pageErrors=[],httpErrors=[];
  page.on('pageerror',error=>pageErrors.push(error.message));page.on('response',response=>{if(response.status()>=400)httpErrors.push({url:response.url(),status:response.status()})});
  await page.goto('http://127.0.0.1:24924'+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  if(name==='borrowed')await page.locator('.tool-record').last().waitFor();
  for(const img of await page.locator('img').all()){if(await img.isVisible()){await img.scrollIntoViewIfNeeded();await img.evaluate(node=>node.decode());}}
  await page.evaluate(()=>window.scrollTo(0,0));
  const observation=await page.evaluate(()=>({title:document.title,overflow:document.documentElement.scrollWidth>innerWidth,canonical:document.querySelector('link[rel="canonical"]')?.href,brokenImages:[...document.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}));
  if(name==='work'){assert.equal(await page.locator('.work-card').count(),13);await page.locator('#project-search').fill('borrowed');assert.equal(await page.locator('.work-card:visible').count(),1);assert.match(await page.locator('.work-card:visible').innerText(),/借物所/);await page.locator('#project-search').fill('');observation.projectCount=13;}
  if(name==='borrowed'){assert.equal(await page.locator('.tool-record').count(),8);observation.originalTools=8;}
  if(name==='evidence'){assert.match(await page.locator('#current-reviews').innerText(),/cold244/);assert.match(await page.locator('#current-products').innerText(),/489 matched pairs/);}
  await page.screenshot({path:path.join(OUT,name+'-'+width+'.png')});
  results.push({name,route,width,height:960,observation,pageErrors,httpErrors});
  assert.equal(observation.overflow,false,name+' overflow');assert.deepEqual(observation.brokenImages,[]);assert.deepEqual(pageErrors,[]);assert.deepEqual(httpErrors,[]);
  await context.close();
 }
 for(const [name,route,needle] of (requested?[]:[['cases','/cases/','Atlas'],['evidence','/evidence/','cold244'],['work','/work/','借物所']])){
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),page=await context.newPage();
  await page.goto('http://127.0.0.1:24924'+route);const text=await page.locator('main').innerText();assert.ok(text.includes(needle));results.push({name,javaScript:false,mainTextLength:text.length,contains:needle});await context.close();
 }
 const source=path.join(ROOT,'evidence/v08/borrowed-evolution-243/source'),target=path.join(DOCS,'studies/borrowed-workshop');
 for(const file of ['candidate-v2/app.js','candidate-v2/style.css','candidate-v2/sw.js','fixture.json','brand/design-system.css'])assert.deepEqual(await fs.readFile(path.join(source,file)),await fs.readFile(path.join(target,file)),file+' unchanged native source');
 await fs.writeFile(path.join(OUT,'results.json'),JSON.stringify({complete:true,results},null,2)+'\n');
 console.log(JSON.stringify({complete:true,renderedRoutes:results.filter(r=>r.width).length,initialHtmlChecks:results.filter(r=>r.javaScript===false).length,nativeApplicationFilesEqual:5,results}));
}finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
