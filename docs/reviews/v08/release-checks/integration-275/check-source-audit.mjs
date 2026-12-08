import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui',DOCS=ROOT+'/.artifacts/release-integration-275/source-audit';
const OUT=ROOT+'/evidence/v08/release-checks/integration-275/source-audit-native';
const {chromium}=createRequire(ROOT+'/package.json')('playwright');
const note="Rosa approved the £28 replacement pads at 14:10. Fit both pads, road-test the rear brake, and keep the old pair in the labelled bag. Brass bell and basket stay on the bike.";
let server,browser;const results=[];
const business=page=>page.locator('article').evaluateAll(nodes=>nodes.map(n=>{const copy=n.cloneNode(true);copy.querySelectorAll('textarea,button,[role="status"]').forEach(el=>el.remove());return {content:copy.textContent.replace(/\s+/g,' ').trim(),note:n.querySelector('textarea').value};}));
try{
 await fs.mkdir(OUT,{recursive:true});
 server=http.createServer(async(req,res)=>{try{let p=path.resolve(DOCS,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(DOCS+'/'))throw Error('path');if((await fs.stat(p)).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type','text/html;charset=utf-8');res.end(await fs.readFile(p));}catch{res.statusCode=404;res.end('Not found');}});
 await new Promise(r=>server.listen(25492,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:25492/before/',{waitUntil:'networkidle'});
 assert.equal(await page.getByRole('textbox',{name:'Workshop note',exact:true}).count(),2);
 await page.getByRole('textbox',{name:'Workshop note',exact:true}).nth(0).fill(note);
 await page.getByRole('button',{name:'Save note',exact:true}).nth(0).click();
 await page.getByRole('status').filter({hasText:'Note saved'}).waitFor();
 await page.reload({waitUntil:'networkidle'});
 assert.equal(await page.getByRole('textbox',{name:'Workshop note',exact:true}).nth(0).inputValue(),note);
 const baseline=await business(page);assert.equal(baseline.length,2);
 await fs.writeFile(path.join(OUT,'native-business-input.json'),JSON.stringify(baseline,null,2)+'\n');
 for(const phase of ['before','after']){
  await page.goto('http://127.0.0.1:25492/'+phase+'/',{waitUntil:'networkidle'});
  for(const [width,height] of [[1440,900],[390,844],[320,740]]){
   await page.setViewportSize({width,height});await page.evaluate(()=>document.fonts.ready);
   assert.deepEqual(await business(page),baseline);
   const metrics=await page.evaluate(()=>{const p=[...document.querySelectorAll('p')].find(p=>p.textContent.startsWith('Rear pads rub'));const style=getComputedStyle(p);return{viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,font:style.fontSize,lineHeight:style.lineHeight,color:style.color,text:p.textContent};});
   assert.equal(metrics.scrollWidth,width);
   await page.evaluate(()=>scrollTo(0,0));
   await page.screenshot({path:path.join(OUT,phase+'-'+width+'.png'),fullPage:true});
   results.push({phase,width,height,metrics,business:await business(page),allOriginalContentEqual:true});
  }
 }
 assert.deepEqual(errors,[]);
 await fs.writeFile(path.join(OUT,'results.json'),JSON.stringify({complete:true,contentMatched:true,changedDataThroughNativeUI:true,pairs:3,results,errors},null,2)+'\n');
 console.log(JSON.stringify({complete:true,pairs:3,records:2,allOriginalContentEqual:true,errors}));
 await context.close();
}finally{if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));}
