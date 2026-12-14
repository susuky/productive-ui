import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fresh,finish,sizes,log,capture,audit,prefix,errors,url} from './common.mjs';
async function probe(w,h){
  let p=await fresh(w,h);
  const tap=(s)=>p.locator(s)[w<800?'tap':'click']();
  const s='.row[data-id="E50-S007"]';
  const wait=s=>p.locator(s).waitFor();
  const text=async (s,expected)=>assert.ok((await p.locator(s).innerText()).includes(expected),s+' expected '+expected);
  await p.evaluate(()=>{
    window.write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(){throw new DOMException('Deliberate quota error','QuotaExceededError')};
  });
  await tap(s);await p.locator('#time').fill('00:30.90');
  await text('#issue','Draft is in this tab only');
  await tap('#form .primary');await text('#warning','Retry save');
  await capture(p,w+'-write-error');
  await p.evaluate(()=>{Storage.prototype.setItem=window.write});
  await tap('[data-action="retry"]');
  assert.equal(await p.locator('#warning').isVisible(),false);
  const ctx=p.context();await p.close();p=await ctx.newPage();p.setDefaultTimeout(3000);await p.goto(url);
  await text(s,'00:30.90');
  await tap('#seed');await tap('[data-action="seed"]');
  const ids=await p.locator('.lane .row').evaluateAll(rows=>rows.map(b=>b.dataset.id));
  assert.equal(ids[8],'E50-S004');assert.equal(ids[9],'E50-S007');
  await tap('#undo');await text(s,'00:30.90');
  await tap('#undo');await text(s,'00:36.15');
  await tap(s);await tap('#panel [data-action="scratch"]');
  await p.pdf({path:'output/'+prefix+'-'+w+'-scratch.pdf',format:'Letter'});
  await tap('#file');
  const [d]=await Promise.all([p.waitForEvent('download'),tap('#panel [data-action="export"]')]);
  const exportPath='output/'+prefix+'-'+w+'-vacant.json';
  await d.saveAs(exportPath);
  await ctx.close();
  p=await fresh(w===1440?320:1440,w===1440?480:900);
  await p.locator('#import').setInputFiles(exportPath);await p.locator('[data-action="replace"]').click();
  await text(s,'Vacant');await p.locator(s).click();await p.locator('[data-action="reinstate"]').click();
  await text(s,'00:36.15');await p.context().close();
  log(w,'PASS rejected localStorage write, retry, tab close/reopen, 00:30.90 tie ordered by entry ID, two undo actions, cross-size vacant lane JSON restore');
}
try{await Promise.all(sizes.map(v=>probe(...v)));assert.deepEqual(errors,[])}finally{await finish()}
