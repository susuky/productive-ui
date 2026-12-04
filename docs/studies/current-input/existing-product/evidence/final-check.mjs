import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditInterface } from '../input/productive-ui/scripts/audit-interface.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out={started_at:new Date().toISOString(),checks:[],audits:{},page_errors:[]};
const b=await chromium.launch({headless:true});
const c=await b.newContext({viewport:{width:1440,height:900}});
const p=await c.newPage();p.on('pageerror',e=>out.page_errors.push(e.message));
const url='http://127.0.0.1:5840/studies/current-input/existing-product/app/';
async function check(name,fn){try{out.checks.push({name,passed:true,detail:await fn()});console.log('PASS',name);}catch(e){out.checks.push({name,passed:false,error:String(e)});console.log('FAIL',name,String(e));}}
async function shot(name){await p.screenshot({path:path.join(root,'evidence',name+'.png'),animations:'disabled'});}
async function failWrites(){await p.evaluate(()=>{window.realSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='release-queue')throw new DOMException('Test write denied','QuotaExceededError');return window.realSet.call(this,key,value);};});}
async function resumeWrites(){await p.evaluate(()=>Storage.prototype.setItem=window.realSet);}
try{
 await p.goto(url);
 await check('final desktop default and active audit',async()=>{
  out.audits.desktop_default=await p.evaluate(auditInterface,{minTextPx:12});await shot('after-desktop');
  await p.locator('[data-id="REL-107"]').click();out.audits.desktop_active=await p.evaluate(auditInterface,{minTextPx:12});await shot('after-desktop-selected');
  assert.equal(out.audits.desktop_default.findings.length,0);assert.equal(out.audits.desktop_active.findings.length,0);
  return 'No automatic findings after the selected count contrast correction';
 });
 await check('resize retains selected record',async()=>{
  await p.setViewportSize({width:390,height:664});
  assert.equal(await p.locator('#detail-title').textContent(),'Billing worker retry');
  assert.equal(await p.locator('.queue-pane').isVisible(),false);
  await shot('after-mobile-selected');out.audits.mobile_active=await p.evaluate(auditInterface,{minTextPx:12});
  await p.locator('#back').click();await shot('after-mobile');out.audits.mobile_default=await p.evaluate(auditInterface,{minTextPx:12});
  assert.equal(out.audits.mobile_default.findings.length,0);assert.equal(out.audits.mobile_active.findings.length,0);
  await p.locator('[data-id="REL-107"]').click();await p.setViewportSize({width:1440,height:900});
  assert.equal(await p.locator('#detail-title').textContent(),'Billing worker retry');assert.equal(await p.locator('.queue-pane').isVisible(),true);
  return '1440 → 390 → 1440 preserves selected release and restores the two-pane layout';
 });
 await check('short phone archive failure, retry, undo failure, undo and dismissal',async()=>{
  await p.setViewportSize({width:390,height:568});await failWrites();await p.locator('#archive').click();
  assert.equal(await p.locator('#retry').isVisible(),true);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('release-queue'))),null);
  await shot('after-short-mobile-archive-error');
  const hit=await p.locator('#retry').evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;});assert(hit);
  await resumeWrites();await p.locator('#retry').click();
  assert.equal(await p.locator('[data-id="REL-107"]').count(),0);
  await failWrites();await p.locator('#undo').click();assert((await p.locator('#notification span').textContent()).includes('Couldn’t undo'));
  await resumeWrites();await p.locator('#undo').click();
  assert.equal(await p.locator('[data-id="REL-107"]').count(),1);
  await p.locator('#dismiss').click();assert.equal(await p.locator('#notification').isVisible(),false);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.filter),'active');
  return 'Both retry routes completed their real write; Undo recovered blocked status; notification did not intercept controls';
 });
 await check('phone filtered navigation preserves context',async()=>{
  await p.locator('[data-filter="blocked"]').click();await p.locator('#search').fill('Nora');
  await p.locator('[data-id="REL-105"]').click();await p.locator('#back').click();
  assert.equal(await p.locator('#search').inputValue(),'Nora');assert.equal(await p.locator('[data-filter="blocked"]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('.record').count(),1);
  await p.locator('#search').fill('REL-107');assert.equal(await p.locator('.record').count(),1);
  await p.locator('#search').fill('Billing');assert.equal(await p.locator('.record').count(),1);
  return 'Owner, identifier and service search work; Back keeps the current query and status';
 });
 await check('long CJK record remains readable and editable',async()=>{
  await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('release-queue'));x.find(x=>x.id==='REL-107').title='帳單工作佇列重新嘗試：處理到期租約後的跨區重送與付款狀態同步';localStorage.setItem('release-queue',JSON.stringify(x));sessionStorage.clear();});
  await p.reload();await p.setViewportSize({width:320,height:568});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.locator('[data-id="REL-107"]').click();assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.locator('#owner').selectOption('Mina');await p.locator('#save').click();
  assert((await p.locator('#save-state').textContent()).includes('Assigned to Mina'));
  await shot('after-long-cjk-mobile');
  return 'Original fixture modified only inside this isolated browser context; full title wraps and assignment saves at 320 px';
 });
 await check('reduced effective viewport at 720 × 450',async()=>{
  await p.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
  await p.reload();await p.setViewportSize({width:720,height:450});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.locator('[data-id="REL-107"]').click();await p.locator('#owner').selectOption('Mina');await p.locator('#save').click();
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  return 'Same effective CSS viewport as 200% zoom on 1440 × 900; tested reflow and save, not OS text enlargement';
 });
}finally{
 await b.close();out.finished_at=new Date().toISOString();await writeFile(path.join(root,'evidence','final-check-results.json'),JSON.stringify(out,null,2));
 console.log(JSON.stringify({passed:out.checks.filter(x=>x.passed).length,total:out.checks.length,page_errors:out.page_errors,audits:Object.fromEntries(Object.entries(out.audits).map(([k,v])=>[k,{findings:v.findings.length,manual:v.manual?.length}]))}));
}
