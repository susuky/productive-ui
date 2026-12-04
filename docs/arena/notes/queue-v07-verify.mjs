import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { auditInterface } from '../../../skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from '../../../skills/productive-ui/scripts/measure-workspace.mjs';
const startedAt=new Date().toISOString();
const root=process.cwd(),file=process.env.QUEUE_CANDIDATE||'docs/arena/candidates/queue-productive-ui-v07-1/index.html',baseline='docs/arena/candidates/queue-productive-ui-v05-1/index.html';
const url=pathToFileURL(root+'/'+file).href;
const result={startedAt,runtime:{node:process.version,platform:process.platform,playwright:'1.65.2'},checks:[],measurements:[],audits:[],screenshots:[],browserErrors:[]};
const b=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
result.runtime.browser=await b.version();
const check=async(name,fn)=>{try{await fn();result.checks.push({name,passed:true});console.log('PASS',name)}catch(e){result.checks.push({name,passed:false,error:e.message});console.log('FAIL',name,e.message);throw e}};
const context=async(width=1440,height=900)=>{const c=await b.newContext({viewport:{width,height},acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>result.browserErrors.push(e.message));await p.goto(url);return {c,p}};
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')));
const idState=async(p,id)=>(await state(p))?.find(x=>x.id===id);
const shot=async(p,name)=>{const path=(process.env.QUEUE_EVIDENCE_PREFIX||'docs/arena/images/queue-v07-')+name+'.png';await p.screenshot({path});result.screenshots.push(path)};
const audit=async(p,name)=>{await p.waitForTimeout(180);const data=await p.evaluate(auditInterface);result.audits.push({name,...data});console.log('AUDIT',name,JSON.stringify(data.findings||[]))};
const measured=async(p,name)=>{const data=await p.evaluate(measureWorkspace,{workspace:'#queue',records:'.record',text:'.record strong'});result.measurements.push({name,...data});console.log('MEASURE',name,JSON.stringify(data))};
try{
 await check('Original eight records and JavaScript syntax',async()=>{
  const source=await fs.readFile(file,'utf8'),before=await fs.readFile(baseline,'utf8');
  new vm.Script(source.match(/<script>([\s\S]*?)<\/script>/)[1]);
  const records=text=>JSON.parse(JSON.stringify(vm.runInNewContext(text.match(/const original=\[[\s\S]*?\];/)[0]+';original')));
  assert.deepEqual(records(source),records(before));assert.equal(records(source).length,8);
 });
 for(const [name,width,height] of [['desktop',1440,900],['phone',390,640],['narrow',320,640]]){
  const {c,p}=await context(width,height);await shot(p,name);await measured(p,name);await audit(p,name);
  const over=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  assert.equal(over,false,name+' horizontal overflow');
  await p.locator('[data-filter="blocked"]').click();await p.locator('[data-id="REL-107"]').click();
  await shot(p,name+'-blocked');await audit(p,name+'-blocked');
  await c.close();
  const bc=await b.newContext({viewport:{width,height}}),bp=await bc.newPage();await bp.goto(pathToFileURL(root+'/'+baseline).href);
  await measured(bp,'baseline-'+name);if(name!=='desktop')await shot(bp,'baseline-'+name);await bc.close();
 }
 await check('Narrow filters fit the CI fallback font with readable labels and full touch targets',async()=>{
  const {c,p}=await context(320,640);
  await p.addStyleTag({content:':root{font-family:"DejaVu Sans",sans-serif!important}'});
  await p.evaluate(()=>document.fonts.ready);
  result.fallbackFont={family:'DejaVu Sans',viewports:[]};
  for(const height of [640,568]){
   await p.setViewportSize({width:320,height});
   const geometry=await p.evaluate(()=>({
    width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,
    controls:[...document.querySelectorAll('.filter')].map(button=>{
     const rect=button.getBoundingClientRect(),style=getComputedStyle(button);
     const range=document.createRange();range.selectNodeContents(button);
     const content=range.getBoundingClientRect();
     return {label:button.textContent.trim().replace(/\s+/g,' '),left:rect.left,right:rect.right,width:rect.width,height:rect.height,fontSize:parseFloat(style.fontSize),contentLeft:content.left,contentRight:content.right};
    })
   }));
   result.fallbackFont.viewports.push(geometry);
   assert.equal(geometry.overflow,0,'CI fallback page overflow at 320×'+height);
   for(const control of geometry.controls){
    assert.ok(control.left>=0&&control.right<=320,control.label+' remains in viewport');
    assert.ok(control.contentLeft>=control.left&&control.contentRight<=control.right,control.label+' text fits its button');
    assert.ok(control.fontSize>=12,control.label+' readable font');
    assert.ok(control.height>=44,control.label+' full touch height');
   }
   for(const [filter,count] of [['blocked',3],['ready',5],['archived',0],['active',8]]){
    await p.locator('[data-filter="'+filter+'"]').click();assert.equal(await p.locator('.record').count(),count);
   }
  }
  await shot(p,'narrow-ci-font');await audit(p,'narrow-ci-font');
  await c.close();
 });
 const {c,p}=await context();
 await check('Search by title, service, owner and ID; all status filters',async()=>{
  assert.equal(await p.locator('.record').count(),8);
  await p.locator('[data-filter="blocked"]').click();assert.equal(await p.locator('.record').count(),3);
  await p.locator('[data-filter="ready"]').click();assert.equal(await p.locator('.record').count(),5);
  await p.locator('[data-filter="archived"]').click();assert.equal(await p.locator('.record').count(),0);
  assert.equal(await p.locator('#reset-view').innerText(),'View all active');await p.locator('#reset-view').click();
  for(const q of ['Billing worker','Billing','Alex','REL-107']){await p.locator('#search').fill(q);assert.ok(await p.locator('[data-id="REL-107"]').count())}
  await p.locator('#search').fill('no-such-release');assert.equal(await p.locator('.record').count(),0);
  assert.equal(await p.locator('#reset-view').innerText(),'Clear search');await p.locator('#reset-view').click();assert.equal(await p.locator('.record').count(),8);
 });
 await check('Blocked release assignment saves, retains focus and survives reload',async()=>{
  await p.locator('[data-filter="blocked"]').click();await p.locator('[data-id="REL-107"]').click();await p.locator('#owner').selectOption('Mina');
  assert.equal(await p.locator('#save-state').innerText(),'Unsaved changes');await p.locator('#save').click();
  assert.equal((await idState(p,'REL-107')).owner,'Mina');assert.equal(await p.locator('#save-state').innerText(),'Saved');assert.equal(await p.evaluate(()=>document.activeElement.id),'owner');
  await p.reload();assert.equal(await p.locator('[data-filter="blocked"]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('#detail-title').innerText(),'Billing worker retry');assert.equal(await p.locator('#owner').inputValue(),'Mina');
  await shot(p,'desktop-saved');
 });
 await check('Draft survives next/previous review and record selection',async()=>{
  await p.locator('#owner').selectOption('Alex');await p.locator('#next').click();assert.equal(await p.locator('#detail-title').innerText(),'Image cache eviction');
  await p.locator('#previous').click();assert.equal(await p.locator('#owner').inputValue(),'Alex');assert.equal(await p.locator('#save-state').innerText(),'Unsaved changes');
  await p.locator('[data-id="REL-103"]').click();await p.locator('[data-id="REL-107"]').click();assert.equal(await p.locator('#owner').inputValue(),'Alex');await p.locator('#owner').selectOption('Mina');
 });
 await check('Archive/undo/restore retain Blocked status and owner',async()=>{
  await p.locator('#archive').click();assert.equal((await idState(p,'REL-107')).status,'archived');assert.equal((await idState(p,'REL-107')).previousStatus,'blocked');
  assert.equal(await p.locator('.record').count(),2);await p.locator('#undo').click();assert.equal((await idState(p,'REL-107')).status,'blocked');assert.equal((await idState(p,'REL-107')).owner,'Mina');
  assert.equal(await p.locator('.record').count(),3);await p.locator('#dismiss').click();await p.locator('#archive').click();
  await p.locator('[data-filter="archived"]').click();assert.equal(await p.locator('#archive').innerText(),'Restore');await p.locator('#archive').click();
  assert.equal((await idState(p,'REL-107')).status,'blocked');await p.locator('#undo').click();assert.equal((await idState(p,'REL-107')).status,'archived');
  await p.locator('#archive').click();await p.locator('#dismiss').click();await p.locator('[data-filter="blocked"]').click();
 });
 await check('Editing a searched owner refreshes queue and detail consistently',async()=>{
  await p.locator('[data-filter="active"]').click();await p.locator('#search').fill('Mina');await p.locator('[data-id="REL-107"]').click();await p.locator('#owner').selectOption('Nora');await p.locator('#save').click();
  assert.equal(await p.locator('[data-id="REL-107"]').count(),0);assert.equal((await idState(p,'REL-107')).owner,'Nora');assert.equal(await p.locator('#search').inputValue(),'Mina');assert.notEqual(await p.locator('#detail-title').innerText(),'Billing worker retry');
  await p.locator('#dismiss').click();await p.locator('#search').fill('');
 });
 await check('CSV export downloads all eight current records',async()=>{
  const downloadPromise=p.waitForEvent('download');await p.locator('#export').click();const download=await downloadPromise;assert.equal(download.suggestedFilename(),'releases.csv');
  const text=await fs.readFile(await download.path(),'utf8');assert.equal(text.trim().split(/\r?\n/).length,9);assert.ok(text.includes('"REL-107","Billing worker retry","Billing","Nora","blocked"'));
 });
 await c.close();
 const failure=await context(),f=failure.p;
 await f.evaluate(()=>{const native=Storage.prototype.setItem;window.failWrites=true;Storage.prototype.setItem=function(k,v){if(this===localStorage&&k==='release-queue'&&window.failWrites)throw new DOMException('Simulated full storage','QuotaExceededError');return native.call(this,k,v)}});
 await check('Real failed save retains draft, truthful state and working retry',async()=>{
  await f.locator('[data-filter="blocked"]').click();await f.locator('[data-id="REL-107"]').click();await f.locator('#owner').selectOption('Mina');await f.locator('#save').click();
  assert.equal(await f.locator('#owner').inputValue(),'Mina');assert.equal(await f.locator('#save-state').innerText(),'Not saved');assert.equal(await f.locator('#save').innerText(),'Retry save');assert.equal(await f.locator('#save-error').isVisible(),true);assert.equal(await state(f),null);
  await shot(f,'desktop-storage-error');await audit(f,'desktop-storage-error');await f.evaluate(()=>window.failWrites=false);await f.locator('#save').click();assert.equal((await idState(f,'REL-107')).owner,'Mina');assert.equal(await f.locator('#save-state').innerText(),'Saved');
 });
 await check('Failed archive and failed undo can recover without status loss',async()=>{
  await f.evaluate(()=>window.failWrites=true);await f.locator('#archive').click();assert.equal((await idState(f,'REL-107')).status,'blocked');assert.equal(await f.locator('#save-error').isVisible(),true);
  await f.evaluate(()=>window.failWrites=false);await f.locator('#archive').click();assert.equal((await idState(f,'REL-107')).status,'archived');
  await f.evaluate(()=>window.failWrites=true);await f.locator('#undo').click();assert.equal((await idState(f,'REL-107')).status,'archived');assert.equal(await f.locator('#notice-text').innerText(),'Could not undo. Try again.');
  await f.evaluate(()=>window.failWrites=false);await f.locator('#undo').click();assert.equal((await idState(f,'REL-107')).status,'blocked');
 });
 await failure.c.close();
 const keyboard=await context(),k=keyboard.p;
 await check('Keyboard-only blocked assignment and focus continuity',async()=>{
  await k.keyboard.press('Tab');assert.equal(await k.evaluate(()=>document.activeElement.id),'export');
  await k.keyboard.press('Tab');await k.keyboard.press('Tab');assert.equal(await k.evaluate(()=>document.activeElement.dataset.filter),'blocked');await k.keyboard.press('Space');
  for(let i=0;i<4;i++)await k.keyboard.press('Tab');
  assert.equal(await k.evaluate(()=>document.activeElement.dataset.id),'REL-107');await k.keyboard.press('Enter');
  for(let i=0;i<10&&await k.evaluate(()=>document.activeElement.id)!=='owner';i++)await k.keyboard.press('Tab');
  assert.equal(await k.evaluate(()=>document.activeElement.id),'owner');
  await k.keyboard.press('ArrowDown');assert.equal(await k.locator('#owner').inputValue(),'Mina');
  await k.keyboard.press('Tab');assert.equal(await k.evaluate(()=>document.activeElement.id),'save');
  await k.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await k.evaluate(()=>document.activeElement.id),'save','Deferred row focus must not steal Save focus');await k.keyboard.press('Enter');
  assert.equal((await idState(k,'REL-107')).owner,'Mina');assert.equal(await k.evaluate(()=>document.activeElement.id),'owner');
  await k.locator('[data-id="REL-107"]').focus();await k.keyboard.press('ArrowDown');assert.equal(await k.evaluate(()=>document.activeElement.dataset.id),'REL-105');
  await k.keyboard.press('End');assert.equal(await k.evaluate(()=>document.activeElement.dataset.id),'REL-103');await k.keyboard.press('Home');assert.equal(await k.evaluate(()=>document.activeElement.dataset.id),'REL-107');
  await k.keyboard.press('/');assert.equal(await k.evaluate(()=>document.activeElement.id),'search');
 });
 await check('IME composition does not submit an assignment',async()=>{
  await k.locator('#owner').selectOption('Alex');await k.evaluate(()=>document.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true})));
  await k.locator('#save').click();assert.equal((await idState(k,'REL-107')).owner,'Mina');
  await k.evaluate(()=>document.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));await k.locator('#save').click();assert.equal((await idState(k,'REL-107')).owner,'Alex');
 });
 await keyboard.c.close();
 const mobile=await context(390,640),m=mobile.p;
 await check('Phone assign/save/return/reload retains the useful filtered queue',async()=>{
  await m.locator('[data-filter="blocked"]').click();await m.locator('#search').fill('billing');await m.locator('[data-id="REL-107"]').click();assert.ok(await m.locator('body').getAttribute('class').then(x=>x.includes('detail-open')));
  await m.locator('#owner').selectOption('Mina');await m.locator('#save').click();await shot(m,'phone-saved');await m.locator('#back').click();await m.waitForFunction(()=>!document.body.classList.contains('detail-open'));
  assert.equal(await m.locator('#search').inputValue(),'billing');assert.equal(await m.locator('[data-filter="blocked"]').getAttribute('aria-pressed'),'true');assert.equal(await m.locator('.record').count(),1);assert.ok((await m.locator('.record').innerText()).includes('Mina'));
  await m.reload();assert.equal(await m.locator('#search').inputValue(),'billing');await m.locator('[data-id="REL-107"]').click();assert.equal(await m.locator('#owner').inputValue(),'Mina');
  await m.goBack();await m.waitForFunction(()=>!document.body.classList.contains('detail-open'));
 });
 await check('Phone scroll/draft, Back/Forward and resize continuity',async()=>{
  await m.locator('#search').fill('');await m.locator('[data-filter="active"]').click();await m.locator('#queue').evaluate(el=>el.scrollTop=el.scrollHeight);await m.waitForTimeout(50);
  const before=await m.locator('#queue').evaluate(el=>el.scrollTop);assert.ok(before>80);
  await m.locator('[data-id="REL-101"]').click();await m.locator('#owner').selectOption('Mina');await m.locator('#back').click();await m.waitForFunction(()=>!document.body.classList.contains('detail-open'));
  const after=await m.locator('#queue').evaluate(el=>el.scrollTop);assert.ok(Math.abs(before-after)<2,'Scroll restored '+before+' -> '+after);
  await m.goForward();await m.waitForFunction(()=>document.body.classList.contains('detail-open'));assert.equal(await m.locator('#owner').inputValue(),'Mina');
  await m.setViewportSize({width:1440,height:900});assert.equal(await m.locator('.queue-pane').isVisible(),true);assert.equal(await m.locator('#detail-title').innerText(),'Checkout validation');
  await m.setViewportSize({width:320,height:640});assert.equal(await m.locator('.queue-pane').isVisible(),false);assert.equal(await m.locator('#owner').inputValue(),'Mina');await shot(m,'narrow-draft');
  await m.locator('#back').click();await m.waitForFunction(()=>!document.body.classList.contains('detail-open'));assert.ok(await m.locator('#queue').evaluate(el=>el.scrollTop)>80);
  await m.locator('[data-id="REL-101"]').click();await m.locator('#detail-title').focus();await m.keyboard.press('/');await m.waitForFunction(()=>!document.body.classList.contains('detail-open'));await m.waitForFunction(()=>document.activeElement.id==='search');assert.equal(await m.evaluate(()=>document.activeElement.id),'search');
  await m.locator('#search').fill('Billing');await m.locator('[data-id="REL-107"]').click();await m.keyboard.press('Escape');await m.waitForFunction(()=>!document.body.classList.contains('detail-open'));
 });
 await check('Short phone viewport keeps save reachable',async()=>{
  await m.setViewportSize({width:390,height:400});await m.locator('[data-id="REL-107"]').click();await m.locator('#owner').selectOption('Nora');await m.locator('#save').scrollIntoViewIfNeeded();await m.locator('#save').click();
  assert.equal((await idState(m,'REL-107')).owner,'Nora');await shot(m,'short-phone-saved');assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 });
 await mobile.c.close();
 const restored=await context(320,568),rp=restored.p;
 await check('Narrow archive/undo notice leaves restored owner and Save usable',async()=>{
  await rp.locator('[data-filter="blocked"]').click();await rp.locator('[data-id="REL-107"]').click();
  await rp.locator('#archive').click();await rp.locator('#undo').click();
  assert.equal(await rp.locator('#undo').isVisible(),false);
  await rp.locator('[data-id="REL-107"]').click();await rp.locator('#owner').selectOption('Nora');
  await rp.locator('#save').click();assert.equal((await idState(rp,'REL-107')).owner,'Nora');
  await rp.reload();assert.equal(await rp.locator('#owner').inputValue(),'Nora');
 });
 await restored.c.close();
 await check('No browser script errors',async()=>assert.deepEqual(result.browserErrors,[]));
 result.completedAt=new Date().toISOString();result.elapsedSeconds=(Date.parse(result.completedAt)-Date.parse(startedAt))/1000;
}catch(e){result.error=e.stack;result.completedAt=new Date().toISOString();result.elapsedSeconds=(Date.parse(result.completedAt)-Date.parse(startedAt))/1000;process.exitCode=1}
finally{await b.close();await fs.writeFile((process.env.QUEUE_REPORT||'docs/arena/notes/queue-v07-verification.json'),JSON.stringify(result,null,2));console.log('RESULT',JSON.stringify({checks:result.checks,errors:result.browserErrors,startedAt:result.startedAt,completedAt:result.completedAt,elapsedSeconds:result.elapsedSeconds}))}
