import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { auditInterface } from './input/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from './input/productive-ui/scripts/measure-workspace.mjs';
const root = new URL('.',import.meta.url).pathname, out=root+'evidence/after/';
await fs.mkdir(out,{recursive:true});
const base='http://127.0.0.1:5840/studies/current-input/continuation/app/';
const seed=JSON.parse(await fs.readFile(root+'baseline/entered-work.json','utf8'));
seed.origins[0].origin='http://127.0.0.1:5840';
const entry=seed.origins[0].localStorage[0], original=JSON.parse(entry.value);
const browser=await chromium.launch({headless:true});
const report={started_at:new Date().toISOString(),checks:[],audits:[],workspaces:[],errors:[],actions:{before:6,after:4},viewports:[]};
const contexts=[];
const check=(name,detail={})=>report.checks.push({name,passed:true,...detail});
const saved=async page=>JSON.parse(await page.evaluate(key=>localStorage.getItem(key),entry.name));
const raw=async page=>await page.evaluate(key=>localStorage.getItem(key),entry.name);
async function fresh(viewport={width:1440,height:900}) {
 const ctx=await browser.newContext({viewport,storageState:seed,acceptDownloads:true});contexts.push(ctx);
 const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto(base);await page.locator('.session').first().waitFor();
 assert.equal(await raw(page),entry.value);
 return page;
}
async function openCover(page) {
 await page.locator('[data-id="s1"] [data-overlap-person="p1"]').click();
 await page.locator('[name="keep-session"][value="s2"]').check();
}
async function capture(page,name,rootSelector='body') {
 await page.screenshot({path:out+name+'.png'});
 report.audits.push({name,...await page.evaluate(auditInterface,{root:rootSelector})});
}
async function buttonReachable(page,selector) {
 return await page.locator(selector).evaluate(el=>{
  const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return r.y>=0&&r.bottom<=innerHeight&&r.x>=0&&r.right<=innerWidth&&(el===hit||el.contains(hit));
 });
}
try {
 const page=await fresh();
 check('Original entered records and complete undo history retained before any action',{sessions:original.sessions.length,historySnapshots:original.history.length});
 await capture(page,'entry-1440x900');
 report.workspaces.push({name:'entry-1440x900',...await page.evaluate(measureWorkspace,{workspace:'.workspace',records:'.session',text:'.session h3'})});
 await page.locator('#filter').selectOption('p4');
 assert.equal(await page.locator('.session').count(),3);
 assert.match(await page.locator('[data-id="s4"]').innerText(),/Keep the oak stool for the 13:15 collection/);
 await capture(page,'filtered-1440x900');
 await page.reload(); assert.equal(await page.locator('#filter').inputValue(),'p4');
 check('Volunteer filter and entered handover note survive reload');
 await page.goto(base);await openCover(page);
 await capture(page,'overlap-needs-cover-1440x900','#overlap-editor');
 assert.deepEqual(await page.locator('#cover-s1 option').evaluateAll(els=>els.map(x=>x.value)),['','p2','p4']);
 check('Cover includes only volunteers free across the entire released session',{available:['Tom Bennett','Elliot Green'],excluded:['Priya Shah','Marta Silva']});
 await page.locator('#cover-s1').selectOption('p2');
 assert.equal(await page.locator('#cover-s1').inputValue(),'p2');
 await page.locator('[name="keep-session"][value="s1"]').check();
 assert.equal(await page.locator('#cover-s1').count(),0);
 await page.locator('[name="keep-session"][value="s2"]').check();
 assert.equal(await page.locator('#cover-s1').inputValue(),'p2');
 check('Switching the keep choice retains the cover draft for that session');
 await page.locator('#overlap-cancel').click();assert.equal(await raw(page),entry.value);
 check('Cancel writes no records or history');
 await openCover(page);await page.locator('#cover-s1').selectOption('p2');
 await capture(page,'overlap-covered-1440x900','#overlap-editor');
 await page.locator('#overlap-apply').click();
 const updated=await saved(page);
 const expected=structuredClone(original.sessions);expected[0].volunteers=['p2'];
 assert.deepEqual(updated.sessions,expected);
 assert.deepEqual(updated.history,[...original.history,original.sessions]);
 assert.equal(await page.locator('#conflict-count').innerText(),'1');
 check('Four-action complete workflow saves cover and overlap resolution together',{activations:['Open overlap','Keep Priya on Clothes worth keeping','Choose Tom','Save assignments'],saves:1,historyEntriesAdded:1});
 await page.reload();assert.deepEqual((await saved(page)).sessions,expected);
 assert.match(await page.locator('[data-id="s1"]').innerText(),/Tom Bennett/);
 await capture(page,'saved-1440x900');
 check('Reload retains changed assignment and every unrelated field and record');
 await page.locator('#undo').click();assert.deepEqual(await saved(page),original);
 await page.reload();assert.deepEqual(await saved(page),original);
 check('One undo and reload restore every original entered field and original history');
 await page.locator('#undo').click();
 assert.deepEqual((await saved(page)).sessions,original.history[0]);
 assert.equal((await saved(page)).history.length,0);
 assert.match(await page.locator('[data-id="s4"]').innerText(),/Wood glue, clamps/);
 check('Original historical undo still works after the new flow');

 const filtered=await fresh();
 await filtered.locator('#conflict-filter').click();
 await openCover(filtered);await filtered.locator('#cover-s1').selectOption('p2');
 await filtered.locator('#overlap-apply').click();
 assert.equal(await filtered.locator('#conflict-filter').getAttribute('aria-pressed'),'true');
 assert.equal(await filtered.locator('.session').count(),2);
 assert.equal((await saved(filtered)).sessions.filter(s=>s.volunteers.length===0).length,0);
 assert.equal(await filtered.evaluate(()=>document.activeElement.classList.contains('overlap-link')),true);
 await capture(filtered,'overlap-filter-completed-1440x900');
 check('Overlap-filter flow retains the filter, stays fully staffed and returns focus to a remaining overlap');
 await filtered.locator('[data-id="s4"] [data-overlap-person="p4"]').click();
 await filtered.locator('#overlap-apply').click();
 assert.equal(await filtered.locator('#empty h3').innerText(),'No overlaps left.');
 assert.equal(await filtered.evaluate(()=>document.activeElement.id),'clear-filter');
 await filtered.locator('#clear-filter').click();assert.equal(await filtered.locator('.session').count(),6);
 check('Completing the remaining overlap reaches the clear state and its visible return action');
 for (const [id,extension] of [['export-csv','csv'],['export-html','html']]) {
  await filtered.locator('.export summary').click();
  const event=filtered.waitForEvent('download');await filtered.locator('#'+id).click();const download=await event;
  const path=out+'completed-schedule.'+extension;await download.saveAs(path);
  const content=await fs.readFile(path,'utf8');
  assert(content.includes('Keep the oak stool for the 13:15 collection.'));
  assert(content.includes('Tom Bennett'));assert(content.includes('Toasters'));
  if(extension==='csv')assert.equal(content.trim().split(/\r?\n/).length,7);
  else assert.equal((content.match(/<article>/g)||[]).length,6);
 }
 await filtered.evaluate(()=>{window.print=()=>window.__printInvoked=true;});
 await filtered.locator('.export summary').click();await filtered.locator('#print').click();
 assert.equal(await filtered.evaluate(()=>window.__printInvoked),true);
 check('CSV, shareable HTML and print still receive the complete saved schedule');

 const note=await fresh();
 await note.locator('[data-note-edit="s4"]').click();
 const originalNote=original.sessions[3].notes;
 assert.equal(await note.locator('#note-text').inputValue(),originalNote);
 await note.locator('#note-text').fill(originalNote+' Bring an extra sanding block.');
 await note.locator('#close-note').click();await note.locator('[data-note-edit="s4"]').click();
 assert.match(await note.locator('#note-text').inputValue(),/sanding block/);
 await note.locator('#note-form button[type=submit]').click();
 await note.reload();assert.match((await saved(note)).sessions[3].notes,/sanding block/);
 await note.locator('#undo').click();assert.deepEqual(await saved(note),original);
 await note.locator('[data-id="s4"] [data-edit]').click();
 await note.locator('#use-slot').click();
 assert.equal(await note.locator('#start').inputValue(),'12:15');
 await note.locator('#session-form button[type=submit]').click();await note.reload();
 assert.equal((await saved(note)).sessions[3].start,'12:15');
 await note.locator('#undo').click();assert.deepEqual(await saved(note),original);
 check('Adjacent note draft/save/reload/undo and time-slot save/reload/undo still work');

 const none=await fresh();
 await none.locator('[data-id="s2"] [data-edit]').click();
 await none.locator('[name="volunteer"][value="p2"]').check();
 await none.locator('[name="volunteer"][value="p4"]').check();
 await none.locator('#session-form button[type=submit]').click();
 await openCover(none);
 assert.equal(await none.locator('#cover-s1').count(),0);
 assert.match(await none.locator('.no-cover').innerText(),/No one else is free 09:30–10:45/);
 await capture(none,'no-cover-1440x900','#overlap-editor');
 await none.locator('#overlap-apply').click();assert.equal((await saved(none)).sessions[0].volunteers.length,0);
 check('No-available-cover state explains the actual time and preserves an explicit unassigned result');

 const keyPage=await fresh();
 await keyPage.locator('[data-id="s1"] [data-overlap-person="p1"]').focus();await keyPage.keyboard.press('Enter');
 await keyPage.locator('[name="keep-session"][value="s1"]').focus();await keyPage.keyboard.press('ArrowDown');
 assert.equal(await keyPage.locator('[name="keep-session"]:checked').inputValue(),'s2');
 await keyPage.keyboard.press('Shift+Tab');
 assert.equal(await keyPage.evaluate(()=>document.activeElement.id),'cover-s1');
 await keyPage.keyboard.press('ArrowDown');
 assert.equal(await keyPage.locator('#cover-s1').inputValue(),'p2');
 assert.equal(await keyPage.evaluate(()=>document.activeElement.id),'cover-s1');
 await keyPage.keyboard.press('Tab');await keyPage.keyboard.press('Tab');await keyPage.keyboard.press('Tab');
 assert.equal(await keyPage.evaluate(()=>document.activeElement.id),'overlap-apply');
 await keyPage.keyboard.press('Enter');assert.equal((await saved(keyPage)).sessions[0].volunteers[0],'p2');
 await keyPage.locator('#undo').click();
 await keyPage.locator('[data-id="s1"] [data-overlap-person="p1"]').focus();await keyPage.keyboard.press('Enter');
 await keyPage.keyboard.press('Escape');
 assert.equal(await keyPage.locator('#overlap-editor').evaluate(el=>el.open),false);
 assert.equal(await keyPage.evaluate(()=>document.activeElement.dataset.overlapPerson),'p1');
 check('Keyboard-only radio/cover/save journey and Escape return focus work');

 for(const viewport of [{width:390,height:664},{width:320,height:568},{width:390,height:500},{width:740,height:400}]) {
  const mobile=await fresh(viewport),suffix=viewport.width+'x'+viewport.height;
  report.viewports.push(viewport);
  await capture(mobile,'entry-'+suffix);
  await openCover(mobile);await capture(mobile,'overlap-needs-cover-'+suffix,'#overlap-editor');
  await mobile.locator('#cover-s1').selectOption('p2');
  await capture(mobile,'overlap-covered-'+suffix,'#overlap-editor');
  assert(await buttonReachable(mobile,'#overlap-apply'));assert(await buttonReachable(mobile,'#overlap-cancel'));
  await mobile.evaluate(()=>{window.__originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='mend-saturday-plan-v1')throw new DOMException('Test quota failure','QuotaExceededError');return window.__originalSetItem.call(this,key,value);};});
  await mobile.locator('#overlap-apply').click();
  assert.match(await mobile.locator('#overlap-message').innerText(),/Could not save/);
  assert.equal(await raw(mobile),entry.value);assert.equal(await mobile.locator('#cover-s1').inputValue(),'p2');
  assert(await buttonReachable(mobile,'#overlap-apply'));assert(await buttonReachable(mobile,'#close-overlap'));
  await capture(mobile,'save-failure-'+suffix,'#overlap-editor');
  await mobile.evaluate(()=>{Storage.prototype.setItem=window.__originalSetItem;});
  await mobile.locator('#overlap-apply').click();
  assert.equal((await saved(mobile)).sessions[0].volunteers[0],'p2');assert.equal((await saved(mobile)).history.length,2);
  await mobile.reload();assert.equal((await saved(mobile)).sessions[0].volunteers[0],'p2');
  await mobile.locator('#undo').click();assert.deepEqual(await saved(mobile),original);
  check('Short viewport saves, retries actual failed storage, reloads and undoes without losing data',{viewport});
  await openCover(mobile);await mobile.locator('#cover-s1').selectOption('p4');
  await mobile.setViewportSize({width:900,height:600});
  assert.equal(await mobile.locator('#cover-s1').inputValue(),'p4');
  await mobile.locator('#overlap-cancel').click();assert.deepEqual(await saved(mobile),original);
  check('Resize retains the active cover choice until cancelled',{from:viewport,to:{width:900,height:600}});
 }
 assert.equal(report.errors.length,0);
 report.finished_at=new Date().toISOString();
 report.passed=true;
} catch(error) {
 report.passed=false;report.failure={message:error.message,stack:error.stack};
 console.error(error);
} finally {
 await fs.writeFile(out+'verification.json',JSON.stringify(report,null,2));
 for(const c of contexts)await c.close();
 await browser.close();
}
console.log(JSON.stringify({passed:report.passed,checks:report.checks,auditFindings:report.audits.map(a=>({name:a.name,findings:a.findings,manual:a.manual})),errors:report.errors,failure:report.failure},null,2));
if(!report.passed)process.exitCode=1;
