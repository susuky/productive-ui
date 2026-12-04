import { chromium } from '/tmp/productive-ui-review.h69y5U/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile,writeFile,copyFile } from 'node:fs/promises';
import path from 'node:path';
import { auditInterface } from './.agents/skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
const root=path.dirname(new URL(import.meta.url).pathname),evidence=path.join(root,'evidence'),view='/home/nvidia/ping/productive-ui/.artifacts/v08/queue-converged-view';
const server=createServer(async(req,res)=>{try{if(req.url==='/favicon.ico'){res.statusCode=204;res.end();return}const f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')||'index.html');res.setHeader('Content-Type',f.endsWith('.html')?'text/html':f.endsWith('.png')?'image/png':'application/octet-stream');res.end(await readFile(f))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const report={started_at:new Date().toISOString(),checks:[],screenshots:[],page_errors:[],external_requests:[],measurements:{}};
const sizes={desktop:{width:1440,height:900},phone:{width:390,height:640}};
async function newPage(size='desktop',file='/'){
 const context=await browser.newContext({viewport:sizes[size],deviceScaleFactor:1,isMobile:size==='phone',hasTouch:size==='phone',acceptDownloads:true});
 const page=await context.newPage();page.on('pageerror',e=>report.page_errors.push(String(e)));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))report.external_requests.push(r.url())});
 await page.goto(file.startsWith('file:')?file:url+file);return {context,page};
}
async function filter(page,value){if(page.viewportSize().width>850)await page.locator('[data-filter="'+value+'"]').click();else await page.locator('#status-filter').selectOption(value)}
async function open(page,id='REL-107'){await page.locator('[data-id="'+id+'"]').click()}
async function back(page){await page.getByRole('button',{name:'Back to queue',exact:true}).click()}
async function snap(page,name,state){
 await page.screenshot({path:path.join(evidence,name+'.png')});await copyFile(path.join(evidence,name+'.png'),path.join(view,name+'.png'));
 const mobileDetail=page.viewportSize().width<=850&&await page.locator('body').evaluate(e=>e.classList.contains('detail-open'));
 const audit=await page.evaluate(auditInterface);
 const measurement=await page.evaluate(measureWorkspace,mobileDetail?{workspace:'.detail',text:'#detail-title'}:{workspace:'.workspace',records:'.record',text:'.record strong'});
 report.screenshots.push({name,state,viewport:page.viewportSize(),audit,measurement});
}
async function test(name,fn){try{await fn();report.checks.push({name,result:'passed'});console.log('PASS '+name)}catch(e){report.checks.push({name,result:'failed',error:String(e),stack:e.stack});console.log('FAIL '+name+' '+String(e))}}
function savedOwner(page,id='REL-107'){return page.evaluate(id=>JSON.parse(localStorage.getItem('release-queue'))?.find(x=>x.id===id)?.owner,id)}
async function hit(page,selector){return page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&t&&(el===t||el.contains(t))})}
try {
 await test('Matched original fixtures and entry/active screenshots',async()=>{
  let baselineOriginal;
  for(const version of ['before','after'])for(const size of ['desktop','phone']){
   const {context,page}=await newPage(size,version==='before'?'/evidence/before.html':'/');
   try{
    const original=await page.evaluate(()=>structuredClone(window.eval('original')));
    if(!baselineOriginal)baselineOriginal=original;else assert.deepEqual(original,baselineOriginal);
    assert.equal(await page.locator('.record').count(),8);
    if(version==='after')await snap(page,'after-'+size+'-default','Original records; all active; REL-108 default selection; scroll 0; 100% zoom');
    await filter(page,'blocked');
    await snap(page,version+'-'+size+'-blocked','Original records; blocked filter; selected REL-107; queue scroll 0; owner Alex; 100% zoom');
    const reasonCount=await page.locator('#queue .reason').count();
    assert.equal(reasonCount,version==='after'?3:0);
    report.measurements[version+'-'+size+'-blocker-descriptions']=reasonCount;
    await open(page);if(version==='after')await snap(page,'after-'+size+'-active','Original records; blocked filter; REL-107; owner Alex; detail scroll 0; 100% zoom');
    await back(page);await page.locator('#search').fill('expired lease');
    assert.equal(await page.locator('.record').count(),version==='after'?1:0);
    report.measurements[version+'-'+size+'-note-search-results']=await page.locator('.record').count();
   }finally{await context.close()}
  }
 });
 for(const size of ['desktop','phone'])await test(size+' assignment, useful return and immediate reload',async()=>{
  const {context,page}=await newPage(size);try{
   await filter(page,'blocked');await page.locator('#search').fill('retry');await open(page);
   await page.locator('#owner').selectOption('Mina');await page.getByRole('button',{name:'Save changes',exact:true}).click();
   assert.equal(await savedOwner(page),'Mina');assert.match(await page.locator('#save-state').innerText(),/Assigned to Mina/);
   await back(page);assert.equal(await page.locator('#search').inputValue(),'retry');assert.equal(await page.locator('#status-filter').inputValue(),'blocked');
   assert.equal(await page.locator('.record[aria-pressed=true]').getAttribute('data-id'),'REL-107');
   assert.match(await page.locator('[data-id="REL-107"] .owner').innerText(),/Mina/);
   await page.reload();assert.equal(await savedOwner(page),'Mina');assert.equal(await page.locator('#search').inputValue(),'retry');
  }finally{await context.close()}
 });
 await test('Keyboard-only search, open, assignment, save, return and navigation endpoints',async()=>{
  const {context,page}=await newPage();try{
   await page.keyboard.press('/');assert.equal(await page.evaluate(()=>document.activeElement.id),'search');
   await page.keyboard.type('expired lease');await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'REL-107');
   await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'detail-title');
   await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'owner');
   await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#owner').inputValue(),'Mina');
   await page.keyboard.press('Control+Enter');assert.equal(await savedOwner(page),'Mina');
   await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'REL-107');
   await page.keyboard.press('/');await page.locator('#search').fill('');await filter(page,'blocked');await open(page);
   await page.keyboard.press('j');assert.match(await page.locator('#detail-title').innerText(),/Image cache/);
   await page.keyboard.press('j');assert.equal(await page.locator('#next').isDisabled(),true);assert.equal(await page.evaluate(()=>document.activeElement.id),'detail-title');
   await page.keyboard.press('k');await page.keyboard.press('k');assert.equal(await page.locator('#previous').isDisabled(),true);
   await page.locator('#owner').focus();await page.locator('#owner').selectOption('Nora');
   const blocked=await page.locator('#owner').evaluate(el=>{const e=new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented});
   assert.equal(blocked,true);assert.equal(await savedOwner(page),'Mina');
  }finally{await context.close()}
 });
 await test('Independent drafts survive navigation and reload; Discard restores only the active record',async()=>{
  const {context,page}=await newPage('phone');try{
   await filter(page,'blocked');await open(page);await page.locator('#owner').selectOption('Mina');
   await page.locator('#next').click();await page.locator('#owner').selectOption('Alex');
   await page.locator('#previous').click();assert.equal(await page.locator('#owner').inputValue(),'Mina');
   await page.reload();assert.equal(await page.locator('#owner').inputValue(),'Mina');
   await page.locator('#discard').click();assert.equal(await page.locator('#owner').inputValue(),'Alex');
   await page.locator('#next').click();assert.equal(await page.locator('#owner').inputValue(),'Alex');
   await page.locator('#discard').click();assert.equal(await page.locator('#owner').inputValue(),'Nora');
  }finally{await context.close()}
 });
 await test('Archive, undo after reload, restore, focus and CSV export',async()=>{
  const {context,page}=await newPage('phone');try{
   await filter(page,'blocked');await open(page);await page.locator('#archive').click();
   assert.equal(await page.locator('.record').count(),2);assert.equal(await page.evaluate(()=>document.activeElement.id),'undo');assert.equal(await hit(page,'#undo'),true);
   await page.reload();await page.locator('#undo').click();assert.equal(await page.locator('.record').count(),3);
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'REL-107');
   await open(page);await page.locator('#archive').click();await filter(page,'archived');await open(page);
   assert.equal(await page.locator('#archive').innerText(),'Restore');await page.locator('#archive').click();assert.equal(await page.locator('.record').count(),0);
   await page.locator('#undo').click();assert.equal(await page.locator('.record').count(),1);
   await open(page);await page.locator('#archive').click();await filter(page,'active');
   const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();const download=await downloadPromise;
   await download.saveAs(path.join(evidence,'releases-export.csv'));const csv=await readFile(path.join(evidence,'releases-export.csv'),'utf8');
   assert.equal(csv.trim().split(/\r?\n/).length,9);assert.equal(csv.split(/\r?\n/)[0],'id,title,service,owner,status');
   assert.match(csv,/"REL-107","Billing worker retry","Billing","Alex","blocked"/);
   assert.equal(await page.locator('.record').count(),8);
  }finally{await context.close()}
 });
 await test('Actual failed storage writes retain the draft and support save/archive/undo retry',async()=>{
  const {context,page}=await newPage('phone');try{
   await filter(page,'blocked');await open(page);
   await page.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;window.failWrites=true;Storage.prototype.setItem=function(k,v){if(k==='release-queue'&&window.failWrites)throw new DOMException('Test quota failure','QuotaExceededError');return window.originalSetItem.call(this,k,v)}});
   await page.locator('#owner').selectOption('Mina');await page.getByRole('button',{name:'Save changes',exact:true}).click();
   assert.match(await page.locator('#save-state').innerText(),/Could not save/);assert.equal(await page.locator('#owner').inputValue(),'Mina');
   assert.equal(await page.evaluate(()=>window.eval('current().owner')),'Alex');assert.equal(await hit(page,'button[type=submit]'),true);
   await snap(page,'after-phone-save-error','Blocked REL-107; actual localStorage write throws; unsaved Mina retained; owner stored Alex');
   await page.locator('#archive').click();assert.match(await page.locator('#save-state').innerText(),/Could not archive/);
   await page.evaluate(()=>window.failWrites=false);await page.getByRole('button',{name:'Save changes',exact:true}).click();assert.equal(await savedOwner(page),'Mina');
   await page.locator('#archive').click();await page.evaluate(()=>window.failWrites=true);await page.locator('#undo').click();
   assert.match(await page.locator('#notification').innerText(),/Could not undo/);assert.equal(await hit(page,'#undo'),true);
   await page.evaluate(()=>window.failWrites=false);await page.locator('#undo').click();assert.equal(await page.locator('.record').count(),3);
  }finally{await context.close()}
 });
 await test('Existing search fields, status filters, no-results and clear route',async()=>{
  const {context,page}=await newPage();try{
   for(const [scope,count] of [['active',8],['blocked',3],['ready',5],['archived',0]]){await filter(page,scope);assert.equal(await page.locator('.record').count(),count)}
   await page.locator('#clear-filters').click();
   for(const [query,count] of [['REL-107',1],['Mina',2],['Messaging',1],['returned orders',1],['not a release here',0]]){await page.locator('#search').fill(query);assert.equal(await page.locator('.record').count(),count)}
   await page.locator('#clear-filters').click();assert.equal(await page.locator('.record').count(),8);assert.equal(await page.locator('#search').inputValue(),'');
  }finally{await context.close()}
 });
 await test('Saved records and entered drafts remain intact at startup',async()=>{
  const {context,page}=await newPage('phone');try{
   const seeded=await page.evaluate(()=>{
    const records=structuredClone(window.eval('original'));records[1].owner='Mina';records[3].status='archived';records[3].previousStatus='blocked';
    localStorage.setItem('release-queue',JSON.stringify(records));
    sessionStorage.setItem('release-queue-view',JSON.stringify({selected:'REL-107',filter:'blocked',query:'',scroll:0,drafts:{'REL-107':'Nora'},detailOpen:true}));
    return records;
   });
   await page.reload();assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('release-queue'))),seeded);
   assert.equal(await page.locator('#owner').inputValue(),'Nora');assert.match(await page.locator('#save-state').innerText(),/Currently Mina/);
   await back(page);await filter(page,'archived');assert.equal(await page.locator('[data-id="REL-105"]').count(),1);
  }finally{await context.close()}
 });
 await test('Long content, enlarged text, short phone, resize and reachable save',async()=>{
  const {context,page}=await newPage('phone');try{
   await page.evaluate(()=>{const records=structuredClone(window.eval('original'));records[1].title='Billing worker retry — expired lease recovery for international subscriptions 訂閱續期';records[1].service='Billing / European subscription processing';records[1].note='Retry queue stalls after an expired lease. Reconcile the outstanding renewal records before resuming the worker, then verify the affected subscription batch.';localStorage.setItem('release-queue',JSON.stringify(records))});
   await page.reload();await filter(page,'blocked');await open(page);await page.locator('#owner').scrollIntoViewIfNeeded();
   assert.equal(await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
   await snap(page,'after-phone-long-content','Long title, service and note fixture; owner form scrolled into view; 390 × 640');
   await page.addStyleTag({content:':root{font-size:30px!important}'});
   await page.locator('button[type=submit]').scrollIntoViewIfNeeded();assert.equal(await hit(page,'button[type=submit]'),true);
   assert.equal(await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
   await page.reload();await page.setViewportSize({width:390,height:360});await page.locator('#owner').scrollIntoViewIfNeeded();await page.locator('#owner').selectOption('Mina');
   await page.locator('button[type=submit]').scrollIntoViewIfNeeded();assert.equal(await hit(page,'button[type=submit]'),true);await page.locator('button[type=submit]').click();assert.equal(await savedOwner(page),'Mina');
   await page.setViewportSize(sizes.desktop);assert.match(await page.locator('#detail-title').innerText(),/international subscriptions/);await back(page);assert.equal(await page.locator('.record[aria-pressed=true]').getAttribute('data-id'),'REL-107');
  }finally{await context.close()}
 });
 await test('Offline file entry, saving and reload without external requests',async()=>{
  const {context,page}=await newPage('desktop','file://'+path.join(root,'index.html'));try{
   await context.setOffline(true);await filter(page,'blocked');await open(page);await page.locator('#owner').selectOption('Mina');await page.locator('button[type=submit]').click();await page.reload();assert.equal(await savedOwner(page),'Mina');assert.equal(await page.locator('#owner').inputValue(),'Mina');
  }finally{await context.close()}
 });
 report.finished_at=new Date().toISOString();
 report.summary={passed:report.checks.filter(x=>x.result==='passed').length,failed:report.checks.filter(x=>x.result==='failed').length,audit_findings:report.screenshots.flatMap(s=>s.audit.findings.map(f=>({state:s.name,...f}))),manual_paint_checks:report.screenshots.flatMap(s=>s.audit.manual.map(f=>({state:s.name,...f})))};
 await writeFile(path.join(evidence,'verification-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report.summary,null,2));
 if(report.summary.failed||report.summary.audit_findings.length||report.page_errors.length||report.external_requests.length)process.exitCode=1;
}finally{await browser.close();server.close()}
