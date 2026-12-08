import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui',W=ROOT+'/.artifacts/ordinary-refinement-265',E=ROOT+'/evidence/v08/ordinary-refinement-265';
const OUT=E+'/native-1',INPUT=E+'/inputs/morrow-workspace.json',input=JSON.parse(await fs.readFile(INPUT,'utf8'));
const {chromium}=createRequire(ROOT+'/package.json')('playwright');
const report={complete:false,observations:[],originals:[],nativeExports:[],continuity:[],enlargement:[]},servers=[];let browser;
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
async function server(dir,port){const s=http.createServer(async(req,res)=>{try{let p=path.resolve(dir,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(p!==dir&&!p.startsWith(dir+'/'))throw Error('path');if((await fs.stat(p)).isDirectory())p=path.join(p,'index.html');res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(p));}catch{res.statusCode=404;res.end('Not found')}});await new Promise((a,b)=>{s.once('error',b);s.listen(port,'127.0.0.1',a)});servers.push(s);}
async function imported(page,url,file=INPUT){await page.goto(url,{waitUntil:'networkidle'});await page.locator('#job-title').waitFor({state:'attached'});await page.locator('#workspace-menu>summary').click();const chooser=page.waitForEvent('filechooser');await page.locator('#import').click();await(await chooser).setFiles(file);await page.locator('#confirm-import').click();await page.locator('#import-dialog').waitFor({state:'hidden'});await page.waitForFunction(()=>document.querySelectorAll('#jobs [data-job]').length===6);}
async function select(page,id){const row=page.locator('[data-job="'+id+'"]');if(!await row.isVisible())await page.locator('#home').click();await row.click();await page.locator('#job-title').click();}
async function snapshot(page,name){await page.evaluate(()=>document.fonts.ready);const o=await page.evaluate(()=>{const box=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};const h=document.querySelector('#job-title'),t=h.firstChild,r=document.createRange();r.setStart(t,0);r.setEnd(t,(t.textContent.match(/^\S+/)||[''])[0].length);return {url:location.href,width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,title:h.textContent,firstWordRectangles:[...r.getClientRects()].map(x=>({x:x.x,y:x.y,width:x.width,height:x.height})),titleBounds:box('#job-title'),details:box('#edit-details'),copies:box('#quantity'),artworkAlt:document.querySelector('#artwork').alt,artworkCaption:document.querySelector('#art-caption').textContent,productionLegend:document.querySelector('fieldset legend').textContent,inks:[document.querySelector('#ink1').value,document.querySelector('#ink2').value],notes:document.querySelector('#notes').value,saveState:document.querySelector('#save-message').dataset.label,visibleText:document.body.innerText}});await page.screenshot({path:OUT+'/'+name+'.png'});await fs.writeFile(OUT+'/'+name+'.json',JSON.stringify(o,null,2)+'\n');report.observations.push({name,...o});return o;}
async function exported(page,name){await page.locator('#workspace-menu>summary').click();const event=page.waitForEvent('download');await page.locator('#export').click();const d=await event,p=OUT+'/'+name+'.json';await d.saveAs(p);const value=JSON.parse(await fs.readFile(p,'utf8'));report.nativeExports.push({name,path:p,jobs:value.jobs.length,drafts:Object.keys(value.drafts).length,artworks:Object.keys(value.artworks).length});return {value,path:p};}
async function original(page,id,phase){await select(page,id);await page.locator('#open-art').click();await page.locator('#art-dialog').waitFor({state:'visible'});const ev=page.waitForEvent('download');await page.locator('#download-original').click();const d=await ev,p=OUT+'/'+phase+'-'+id+'-original.svg';await d.saveAs(p);const job=input.jobs.find(j=>j.id===id),raw=await fs.readFile(p,'utf8');assert.equal(raw,input.artworks[job.art]);const filePage=await page.context().newPage();await filePage.goto(pathToFileURL(p).href);await filePage.locator('svg').waitFor();const dimensions=await filePage.evaluate(()=>({root:document.documentElement.localName,width:document.documentElement.getAttribute('width'),height:document.documentElement.getAttribute('height'),viewBox:document.documentElement.getAttribute('viewBox')}));await filePage.screenshot({path:OUT+'/'+phase+'-'+id+'-original-open.png'});await filePage.close();report.originals.push({phase,id,path:p,exactOriginal:true,dimensions});await page.locator('[data-close="art-dialog"]').click();}
try{
 await fs.mkdir(OUT,{recursive:true});
 await server(W+'/before/docs',25400);await server(W+'/candidate/docs',25401);
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const phase of ['before','candidate']){
  const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),page=await context.newPage(),url='http://127.0.0.1:'+(phase==='before'?25400:25401)+'/studies/morrow-press/';
  await imported(page,url);
  for(const [width,height] of [[1440,900],[390,844],[320,740]]){
   await page.setViewportSize({width,height});
   for(const id of ['MP-1042','MP-1044']){
    await select(page,id);const o=await snapshot(page,phase+'-'+id+'-'+width);assert.equal(o.overflow,false);
    if(phase==='candidate'){const j=input.drafts[id]||input.jobs.find(x=>x.id===id),tokens=/INK_A|INK_B|PAPER/.test(input.artworks[j.art]);const expected=tokens?j.title+' — print preview with '+j.inks.join(' and ')+' inks':j.art+' — original artwork for '+j.title;assert.equal(o.artworkAlt,expected);assert.equal(o.productionLegend,'Production inks');if(width===320&&id==='MP-1042')assert.equal(o.firstWordRectangles.length,1);assert.ok(o.details.width>=44&&o.details.height>=44);}
   }
  }
  for(const id of ['MP-1043','MP-1044'])await original(page,id,phase);
  const exact=await exported(page,phase+'-unchanged-workspace');assert.deepEqual(exact.value,input);report.continuity.push({phase,step:'complete native import/export',exactOriginalData:true});
  if(phase==='candidate'){
   await page.setViewportSize({width:390,height:844});await select(page,'MP-1043');
   const old=input.jobs.find(j=>j.id==='MP-1043').notes,changed=old+'\nCall Mina when both sleeves are packed.';
   await page.locator('#notes').fill(changed);await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#save-message').dataset.label==='Saved on this device');
   await page.reload({waitUntil:'networkidle'});await select(page,'MP-1043');assert.equal(await page.locator('#notes').inputValue(),changed);
   const transfer=await exported(page,'candidate-corrected-workspace');const expected=structuredClone(input);expected.jobs.find(j=>j.id==='MP-1043').notes=changed;assert.deepEqual(transfer.value,expected);
   const fresh=await browser.newContext({viewport:{width:320,height:740},acceptDownloads:true}),q=await fresh.newPage();await imported(q,url,transfer.path);await select(q,'MP-1043');assert.equal(await q.locator('#notes').inputValue(),changed);
   const next=changed+'\nPickup remains at 10:30.';await q.locator('#notes').fill(next);await q.locator('#save').click();await q.waitForFunction(()=>document.querySelector('#save-message').dataset.label==='Saved on this device');await q.reload({waitUntil:'networkidle'});await select(q,'MP-1043');assert.equal(await q.locator('#notes').inputValue(),next);await snapshot(q,'candidate-restored-next-edit-320');
   const final=await exported(q,'candidate-restored-next-edit');expected.jobs.find(j=>j.id==='MP-1043').notes=next;assert.deepEqual(final.value,expected);report.continuity.push({phase,step:'correction, reload, native fresh restoration and next saved edit',completeData:true,pendingDraftRetained:true,originalsRetained:true});
   await fresh.close();
   for(const includeRoot of [true,false]){
    await page.reload({waitUntil:'networkidle'});await select(page,'MP-1042');await page.setViewportSize({width:320,height:740});
    const enlargement=await page.evaluate(includeRoot=>{const rows=[...document.querySelectorAll('*')].filter(e=>includeRoot||e!==document.documentElement).map(e=>{const s=getComputedStyle(e);return {e,font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight)}});for(const r of rows){if(Number.isFinite(r.font))r.e.style.setProperty('font-size',r.font*2+'px','important');if(Number.isFinite(r.line))r.e.style.setProperty('line-height',r.line*2+'px','important');}return {includeRoot,elements:rows.length,mismatches:rows.filter(r=>Number.isFinite(r.font)&&Math.abs(parseFloat(getComputedStyle(r.e).fontSize)-r.font*2)>.1).length}},includeRoot);
    await page.locator('#edit-details').click();await page.locator('#details-dialog').waitFor({state:'visible'});assert.equal(await page.locator('#details-form [name=title]').inputValue(),'Neighbourhood Seed Swap');await page.locator('[data-close="details-dialog"]').click();
    await page.locator('#quantity').fill('184');await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#save-message').dataset.label==='Saved on this device');
    const o=await snapshot(page,'candidate-text-200-'+(includeRoot?'root':'fixed-root'));assert.equal(o.overflow,false);assert.equal(enlargement.mismatches,0);report.enlargement.push({...enlargement,actualDetailsAndSave:true});
   }
  }
  await context.close();
 }
 report.complete=true;console.log(JSON.stringify({complete:true,observations:report.observations.length,nativeExports:report.nativeExports.length,originalDownloads:report.originals.length,enlargementCases:report.enlargement.length}));
}catch(error){report.failure=String(error);throw error}
finally{await fs.writeFile(OUT+'/results.json',JSON.stringify(report,null,2)+'\n');if(browser)await browser.close();for(const s of servers)await new Promise(resolve=>s.close(resolve));}
