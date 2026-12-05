import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {auditInterface} from '../../../../skills/productive-ui/scripts/audit-interface.mjs';
const out='docs/reviews/v08/ordinary-refinement-1';const browser=await chromium.launch({headless:true});const results=[],errors=[];
const base='http://127.0.0.1:5840/studies/current-input/';
try{
 for(const product of ['new-product','existing-product','continuation'])for(const[w,h]of [[1440,900],[390,400],[320,568]]){
  const c=await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(base+product+'/refinement-1/app/',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);
  const checks=[{state:'entry',result:await p.evaluate(auditInterface)}];
  if(product==='new-product')await p.locator('#newNote').click();
  if(product==='existing-product')await p.locator('[data-id=REL-107]').click();
  if(product==='continuation')await p.locator('[data-edit=s4]').click();
  checks.push({state:'active',result:await p.evaluate(auditInterface,{root:product==='continuation'?'#editor':product==='new-product'?'#noteDialog':'body'})});
  results.push({product,viewport:[w,h],audits:checks});
  await c.close();
 }
 const c=await browser.newContext({viewport:{width:390,height:400},serviceWorkers:'block'}),p=await c.newPage();
 p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'continuation/refinement-1/app/',{waitUntil:'networkidle'});
 const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')));
 await p.locator('[data-edit=s4]').click();await p.locator('#edit-session-name').click();
 await p.locator('#title').fill('Chairs for Saturday');await p.locator('#notes').fill('Keep the original stool; add the brass screws.');
 await p.locator('[name=volunteer][value=p2]').check();await p.locator('#start').fill('12:45');await p.locator('#end').fill('14:00');
 await p.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='mend-saturday-plan-v1')throw new DOMException('Full device fixture','QuotaExceededError');return window.originalSetItem.call(this,k,v)}});
 await p.locator('#session-form button[type=submit]').click();
 assert.match(await p.locator('#form-message').textContent(),/Could not save/);
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1'))),before);
 await p.screenshot({path:out+'/mend-after-failed-write.png'});
 await p.locator('#close-editor').click();await p.reload();await p.locator('[data-edit=s4]').click();
 assert.equal(await p.locator('#title').inputValue(),'Chairs for Saturday');
 assert.equal(await p.locator('#notes').inputValue(),'Keep the original stool; add the brass screws.');
 assert.equal(await p.locator('#start').inputValue(),'12:45');assert.equal(await p.locator('#end').inputValue(),'14:00');assert.equal(await p.locator('[name=volunteer][value=p2]').isChecked(),true);
 await p.locator('#session-form button[type=submit]').click();await p.reload();
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')));
 assert.equal(saved.sessions.find(x=>x.id==='s4').title,'Chairs for Saturday');
 assert.equal(saved.sessions.find(x=>x.id==='s4').notes,'Keep the original stool; add the brass screws.');
 await p.locator('#undo').click();assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1'))),before);
 results.push({scenario:'failed-write-close-reload-retry-undo',passed:true,fields:['title','notes','start','end','volunteers'],undo:'exact prior sessions and history'});
 await p.locator('[data-edit=s4]').click();await p.locator('#edit-session-name').click();await p.locator('#title').fill('A long session for careful restoration of well-loved chairs, stools and small wooden family treasures');
 await p.locator('#close-editor').click();await p.locator('[data-edit=s4]').click();
 assert.equal(await p.locator('#edit-session-name span').textContent(),'Edit session');
 assert.equal(await p.locator('#title').evaluate(e=>e.closest('.form-body')!==null),true);
 await p.screenshot({path:out+'/mend-after-long-title-draft.png'});
 results.push({scenario:'long-title-heading-reflows-to-body',passed:true});await c.close();
} catch(e){results.push({fatal:String(e),stack:e.stack});process.exitCode=1}
finally{await browser.close();await fs.writeFile(out+'/final-checks.json',JSON.stringify({createdAt:new Date().toISOString(),results,errors},null,2)+'\n');console.log(JSON.stringify({audits:results.filter(r=>r.audits).map(r=>({product:r.product,viewport:r.viewport,states:r.audits.map(a=>({state:a.state,findings:a.result.findings,manual:a.result.manual.length}))})),flows:results.filter(r=>!r.audits),errors},null,2));}
