// From the static app directory, run node tests/flow.mjs using Playwright and Chrome.
import {run} from './browser.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const sample=JSON.parse(await readFile('night.json'));
const note='Blue haze around the core.\nSecond look ✦\nKeep <angle> & "quotes".';
const download=async(p,touch)=>{
  const [transfer]=await Promise.all([p.waitForEvent('download'),p.locator('#download')[touch?'tap':'click']()]);
  const buffer=await readFile(await transfer.path());
  return {name:transfer.suggestedFilename(),buffer,mimeType:'application/json'}
};
const read=f=>JSON.parse(f.buffer.toString());
const checkWidth=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
const record=(p,id)=>p.locator('li').filter({has:p.getByText(id,{exact:true})});
const query=(p,term)=>p.locator('#query').fill(term);
const state=(p,status)=>p.locator('.result [data-state="'+status+'"]');
const content=(p,id)=>p.locator('#'+id).textContent();
const reload=async p=>{await p.reload();await p.waitForSelector('li')};
async function test(width,newPage){
 const p=await newPage(width);
 const touch=width<830;
 const act=control=>touch?control.tap():control.click();
 const use=id=>act(record(p,id).locator('.target'));
 const status=s=>act(state(p,s));
 const current=async id=>assert.equal(await content(p,'catalog'),id);
 await checkWidth(p);
 assert.deepEqual(read(await download(p,touch)),sample);
 await query(p,'Double Cluster');
 assert.equal(await p.locator('li:visible').count(),2);
 await use('NGC 884'); await current('NGC 884');
 assert.equal(await content(p,'nextid'),'M 45');
 await p.locator('#note').fill(note);
 await status('skipped');
 await use('NGC 869');
 assert.equal(await p.locator('#note').inputValue(),sample.targets[1].note);
 await query(p,'ngc884');
 assert.equal(await p.locator('li:visible').count(),1);
 await use('NGC 884');
 assert.equal(await p.locator('#note').inputValue(),note);
 const up=record(p,'NGC 884').locator('.earlier');
 for(let i=0;i<4;i++){
   if (touch) await up.tap({position:{x:6,y:22}});
   else {
    await up.focus();
    await p.keyboard.press(i%2?'Space':'Enter');
    assert(await up.evaluate(el=>el===document.activeElement && el.matches(':focus-visible')))
   }
 }
 assert.equal(await content(p,'nextid'),'M 45');
 await reload(p); await current('NGC 884');
 assert.equal(await state(p,'skipped').getAttribute('aria-pressed'),'true');
 await status('planned');
 assert.equal(await content(p,'nextid'),'NGC 884');
 await status('observed');
 await reload(p);
 await current('NGC 884');
 assert.equal(await state(p,'observed').getAttribute('aria-pressed'),'true');
 await status('planned');
 await status('observed');
 await act(p.locator('#jump'));
 await current('M 45');
 await status('skipped');
 await query(p,'orions sword');
 assert.equal(await p.locator('li:visible').count(),2);
 await use('M 43');await current('M 43');
 await p.locator('#note').fill('Faint\nVery faint.');
 await query(p,'no such target');
 assert.equal(await p.locator('#empty').isVisible(),true);
 await act(p.locator('#reset'));
 await query(p,'M43');
 await checkWidth(p);
 const expected=structuredClone(sample);
 const target=expected.targets.splice(4,1)[0];
 target.status='observed';target.note=note;
 expected.targets.unshift(target);
 expected.targets[1].status='skipped';
 expected.targets[5].note='Faint\nVery faint.';
 const transfer=await download(p,touch);
 assert.deepEqual(read(transfer),expected);
 console.log(width,'order, notes, reload, corrections, filtered whole download passed');
 const q=await newPage(width===1440?390:320);
 const open=async file=>{
  const [picker]=await Promise.all([q.waitForEvent('filechooser'),q.locator('#open').tap()]);
  await picker.setFiles(file)
 };
 await open({...transfer,buffer:Buffer.from('{}')});
 await q.waitForSelector('#issue');
 assert.deepEqual(read(await download(q,true)),sample);
 await open(transfer);
 await q.locator('dialog button[value=cancel]').tap();
 assert.deepEqual(read(await download(q,true)),sample);
 await open(transfer);
 await q.locator('.confirm').tap();
 await q.waitForFunction(()=>document.querySelector('#catalog').textContent==='NGC 869');
 assert.deepEqual(read(await download(q,true)),expected);
 await checkWidth(q);
 await state(q,'observed').tap();
 expected.targets[2].status='observed';
 await reload(q);
 assert.deepEqual(read(await download(q,true)),expected);
 for(let v=0;v<4;v++){
  await q.locator('#jump').tap();
  await state(q,'skipped').tap();
 }
 assert.equal(await q.locator('#complete').isVisible(),true);
 await state(q,'planned').tap();
 assert.equal(await content(q,'nextid'),'M 1');
 await q.locator('#note').fill('Restored after last');
 await reload(q);
 assert.equal(await q.locator('#note').inputValue(),'Restored after last');
 console.log(width,'new phone, bad file, cancel, handoff, continue, completion, reopen passed');
}
await run(async newPage=>{
 const results=await Promise.allSettled([1440,390,320].map(width=>test(width,newPage)));
 for(const result of results)if(result.status==='rejected'){console.error(result.reason);process.exitCode=1}
})
