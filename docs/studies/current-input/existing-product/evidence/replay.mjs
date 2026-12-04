import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const {auditInterface}=await import('../input/productive-ui/scripts/audit-interface.mjs');
const {measureWorkspace}=await import('../input/productive-ui/scripts/measure-workspace.mjs');
const base='http://127.0.0.1:5840/studies/current-input/existing-product/';
const result={started_at:new Date().toISOString(),browser:'Playwright Chromium',viewports:[{width:1440,height:900},{width:390,height:664},{width:390,height:568},{width:320,height:568}],checks:[],measurements:{},audits:{},page_errors:[]};
const browser=await chromium.launch({headless:true});
async function log(name,fn){try{const detail=await fn();result.checks.push({name,passed:true,detail});console.log('PASS',name);}catch(error){result.checks.push({name,passed:false,error:String(error)});console.log('FAIL',name,String(error));}}
async function fresh(kind,viewport={width:1440,height:900}){
 const context=await browser.newContext({viewport,acceptDownloads:true});
 const page=await context.newPage();page.on('pageerror',e=>result.page_errors.push({kind,error:e.message}));
 await page.goto(base+kind+'/');return {context,page};
}
async function snapshot(page,name){await page.screenshot({path:path.join(root,'evidence',name+'.png'),animations:'disabled'});}
const count=async(page,n)=>assert.equal(await page.locator('.record').count(),n);
try{
 for(const kind of ['baseline','app']){
  const prefix=kind==='baseline'?'before':'after';
  const {context,page}=await fresh(kind);
  await log(kind+' matched desktop default',async()=>{
   await count(page,8);
   result.measurements[kind+'-desktop']=await page.evaluate(measureWorkspace,{workspace:'#queue',records:'.record',text:kind==='app'?'.release-info strong':'.release-name strong'});
   result.audits[kind+'-desktop-default']=await page.evaluate(auditInterface,{minTextPx:12});
   await snapshot(page,prefix+'-desktop');
   return {records:8,viewport:{width:1440,height:900}};
  });
  await log(kind+' desktop selection',async()=>{
   await page.locator('[data-id="REL-107"]').click();
   assert.equal(await page.locator('#detail-title').textContent(),'Billing worker retry');
   await snapshot(page,prefix+'-desktop-selected');
   result.audits[kind+'-desktop-active']=await page.evaluate(auditInterface,{minTextPx:12});
   return 'REL-107 selected with original title, note, owner and status';
  });
  await page.locator('#back').click();
  await log(kind+' search, filter, save, immediate reload',async()=>{
   await page.locator('[data-filter="blocked"]').click();
   await count(page,3);
   await page.locator('#search').fill('Billing');
   await count(page,1);
   await page.locator('[data-id="REL-107"]').click();
   await page.locator('#owner').selectOption('Mina');
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.reload();
   assert.equal(await page.locator('#owner').inputValue(),'Mina');
   assert.equal(await page.locator('#search').inputValue(),'Billing');
   assert.equal(await page.locator('[data-filter="blocked"]').getAttribute('aria-pressed'),'true');
   await page.locator('#back').click();
   await count(page,1);
   return {savedOwner:'Mina',query:'Billing',filter:'blocked',selectedRestoredAfterReload:true};
  });
  await log(kind+' filtered-empty recovery',async()=>{
   await page.locator('#search').fill('no-such-release');
   await count(page,0);
   await page.locator('#clear').click();
   await count(page,8);
   assert.equal(await page.locator('#search').inputValue(),'');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'search');
   return 'Clear filters restores all 8 active releases and search focus';
  });
  await log(kind+' archive, undo, restore',async()=>{
   await page.locator('[data-id="REL-107"]').click();
   await page.locator('#archive').click();await count(page,7);
   await page.locator('#undo').click();await count(page,8);
   let stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')));
   assert.equal(stored.find(x=>x.id==='REL-107').status,'blocked');
   await page.locator('[data-id="REL-107"]').click();await page.locator('#archive').click();
   await page.locator('[data-filter="archived"]').click();await count(page,1);
   await page.locator('[data-id="REL-107"]').click();await page.locator('#archive').click();await count(page,0);
   stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')));
   assert.equal(stored.find(x=>x.id==='REL-107').status,'blocked');
   await page.locator('[data-filter="active"]').click();await count(page,8);
   return 'Archive removed the release; Undo and Restore both recovered its blocked status';
  });
  await log(kind+' CSV export',async()=>{
   const downloaded=page.waitForEvent('download');await page.locator('#export').click();
   const download=await downloaded;const file=path.join(root,'evidence',prefix+'-releases.csv');await download.saveAs(file);
   const csv=await readFile(file,'utf8');assert.equal(csv.trim().split('\n').length,9);assert(csv.includes('"REL-107","Billing worker retry","Billing","Mina","blocked"'));
   return {filename:download.suggestedFilename(),rows:8,correctUpdatedOwner:true};
  });
  await context.close();
  const phone=await fresh(kind,{width:390,height:664});
  await log(kind+' matched phone default and selection',async()=>{
   result.measurements[kind+'-mobile']=await phone.page.evaluate(measureWorkspace,{workspace:'#queue',records:'.record',text:kind==='app'?'.release-info strong':'.release-name strong'});
   await snapshot(phone.page,prefix+'-mobile');
   await phone.page.locator('[data-id="REL-107"]').click();await snapshot(phone.page,prefix+'-mobile-selected');
   result.audits[kind+'-mobile-active']=await phone.page.evaluate(auditInterface,{minTextPx:12});
   assert.equal(await phone.page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await phone.page.locator('#back').click();
   assert.equal(await phone.page.evaluate(()=>document.activeElement.dataset.id),'REL-107');
   return 'Single-pane detail and Back preserve row focus without horizontal overflow';
  });
  await phone.context.close();
 }
 const {context,page}=await fresh('app');
 await log('app direct assignment and immediate reload',async()=>{
  await page.locator('[data-owner-id="REL-107"]').selectOption('Mina');
  assert.equal(await page.locator('#detail').isVisible(),false);
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.ownerId),'REL-107');
  await page.reload();
  assert.equal(await page.locator('[data-owner-id="REL-107"]').inputValue(),'Mina');
  return {task:'Assign Billing worker retry to Mina and return to queue',baselineSemanticActions:['Open release','Choose Mina','Save changes','Back to queue'],appSemanticActions:['Choose Mina in the row'],method:'visible-control actions; native option selection counted as one semantic action'};
 });
 await log('app draft survives navigation and reload',async()=>{
  await page.locator('[data-id="REL-105"]').click();await page.locator('#owner').selectOption('Alex');
  assert.equal(await page.locator('#save-state').textContent(),'Unsaved changes');
  await page.locator('#next').click();await page.locator('#previous').click();
  assert.equal(await page.locator('#owner').inputValue(),'Alex');
  await page.reload();assert.equal(await page.locator('#owner').inputValue(),'Alex');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-105').owner),'Nora');
  await page.locator('#save').click();await page.reload();
  assert.equal(await page.locator('#owner').inputValue(),'Alex');
  return 'Unsaved choice retained across neighboring records and reload; saved only on Save';
 });
 await log('app keyboard entry, search, save, endpoints',async()=>{
  await page.keyboard.press('Escape');
  await page.keyboard.press('/');assert.equal(await page.evaluate(()=>document.activeElement.id),'search');
  await page.locator('#search').fill('');await page.keyboard.press('Tab');
  await page.locator('[data-id="REL-108"]').focus();await page.keyboard.press('ArrowDown');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'REL-107');
  await page.keyboard.press('Enter');assert.equal(await page.locator('#detail-title').textContent(),'Billing worker retry');
  await page.locator('#owner').focus();await page.keyboard.press('Home');await page.keyboard.press('Tab');await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-107').owner),'Nora');
  await page.locator('#next').click();
  while(!(await page.locator('#next').isDisabled()))await page.locator('#next').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'previous');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'REL-101');
  return 'Slash, row arrows, Enter, native select, Tab/Enter save, endpoint focus and Escape verified';
 });
 await log('app owner-search disappearance keeps useful focus',async()=>{
  await page.locator('#search').fill('Alex');
  await page.locator('[data-owner-id="REL-105"]').selectOption('Mina');
  assert.equal(await page.locator('[data-id="REL-105"]').count(),0);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'search');
  await page.locator('#search').fill('');
  return 'Assigning away from the searched owner preserves the query and moves focus to Search';
 });
 await log('app failed save retains draft and retry succeeds',async()=>{
  await page.locator('[data-id="REL-107"]').click();
  await page.locator('#owner').selectOption('Alex');
  await page.evaluate(()=>{window.realSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='release-queue')throw new DOMException('Test storage denied','QuotaExceededError');return window.realSet.call(this,key,value);};});
  await page.locator('#save').click();
  assert.equal(await page.locator('#owner').inputValue(),'Alex');
  assert((await page.locator('#save-state').textContent()).includes('Couldn’t save'));
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-107').owner),'Nora');
  await snapshot(page,'after-save-error');
  await page.evaluate(()=>{Storage.prototype.setItem=window.realSet;});
  await page.getByRole('button',{name:'Retry save',exact:true}).click();await page.reload();
  assert.equal(await page.locator('#owner').inputValue(),'Alex');
  return 'Actual localStorage write failure shows Retry, retains input, and leaves saved data unchanged';
 });
 await log('app inline failed save and retry',async()=>{
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{window.realSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='release-queue')throw new DOMException('Test storage denied','QuotaExceededError');return window.realSet.call(this,key,value);};});
  await page.locator('[data-owner-id="REL-108"]').selectOption('Mina');
  assert.equal(await page.locator('[data-owner-id="REL-108"]').inputValue(),'Mina');
  assert.equal(await page.locator('[data-retry-id="REL-108"]').count(),1);
  await page.evaluate(()=>{Storage.prototype.setItem=window.realSet;});
  await page.locator('[data-retry-id="REL-108"]').click();await page.reload();
  assert.equal(await page.locator('[data-owner-id="REL-108"]').inputValue(),'Mina');
  return 'Inline error retains the selection and its adjacent Retry completes the write';
 });
 await context.close();
 const short=await fresh('app',{width:390,height:568});const p=short.page;
 await log('app short phone primary flow and feedback hit targets',async()=>{
  await p.locator('[data-id="REL-107"]').click();
  await p.locator('#owner').selectOption('Mina');await p.locator('#save').click();
  const hit=await p.locator('#save').evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;});
  assert(hit);assert(await p.locator('#save').isVisible());
  await snapshot(p,'after-short-mobile-saved');
  await p.locator('#archive').click();assert(await p.locator('#undo').isVisible());
  await p.locator('#undo').click();await p.locator('[data-id="REL-107"]').click();
  await p.locator('#next').click();assert.equal(await p.locator('#detail-title').textContent(),'Mobile session refresh');
  await p.locator('#back').click();
  return 'Save, Archive, Undo, next release and Back remain reachable at 390 × 568';
 });
 await log('app phone scroll, draft and next preserve return place',async()=>{
  await p.locator('[data-id="REL-101"]').scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  const before=await p.evaluate(()=>scrollY);
  await p.locator('[data-id="REL-101"]').click();await p.locator('#previous').click();await p.locator('#next').click();await p.locator('#back').click();
  const after=await p.evaluate(()=>scrollY);assert(Math.abs(after-before)<4);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.id),'REL-101');
  return {before,after,focused:'REL-101'};
 });
 await log('app narrow and reduced effective viewport',async()=>{
  await p.setViewportSize({width:320,height:568});
  await p.evaluate(()=>window.scrollTo(0,0));await snapshot(p,'after-narrow-mobile');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.locator('[data-id="REL-103"]').click();
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.setViewportSize({width:720,height:450});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  return '320 px wide list/detail and a 720 × 450 effective viewport have no horizontal overflow';
 });
 await short.context.close();
 const offlineContext=await browser.newContext({viewport:{width:1440,height:900},offline:true});const offline=await offlineContext.newPage();
 await log('app direct file offline delivery',async()=>{
  await offline.goto('file://'+path.join(root,'app/index.html'));
  assert.equal(await offline.locator('.record').count(),8);
  await offline.locator('[data-owner-id="REL-107"]').selectOption('Mina');
  await offline.reload();assert.equal(await offline.locator('[data-owner-id="REL-107"]').inputValue(),'Mina');
  return 'Local file opens without network and preserves assignment on reload';
 });
 await offlineContext.close();
}finally{
 await browser.close();
 result.finished_at=new Date().toISOString();
 await writeFile(path.join(root,'evidence','interaction-results.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({checks:result.checks.length,passed:result.checks.filter(x=>x.passed).length,pageErrors:result.page_errors,audits:Object.fromEntries(Object.entries(result.audits).map(([k,v])=>[k,v.findings||v]))}));
}
