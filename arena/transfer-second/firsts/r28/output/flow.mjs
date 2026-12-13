import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync} from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import assert from 'node:assert/strict';
const folder=process.argv[2],dest='output/'+folder+'/';
const server=createServer((req,res)=>{
  const file=req.url.split('/').at(-1)||'index.html';
  if(!['index.html','app.js','style.css','meet.js'].includes(file)){
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200,{'content-type':({'html':'text/html','js':'text/javascript','css':'text/css'})[file.split('.').pop()]+';charset=utf-8'});
  res.end(readFileSync('site/'+file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/sub/meet/';
let browser,problems=[];
async function fresh(width=1360,height=830){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<500});
  const p=await context.newPage();p.setDefaultTimeout(2400);
  p.on('pageerror',e=>{problems.push(e.message);console.error(e.message)});
  await p.goto(url);return p;
}
try {
browser=await chromium.launch({headless:true,args:['--disable-gpu']});

const p=await fresh(390,740);
const rows=async(page=p)=>await page.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage)[0])));
const click=sel=>p.locator(sel).tap();
const lane=(s,id)=>s.events[id.split('-')[0]].entries.find(r=>r.entry_id===id);
const place=(s,id)=>[lane(s,id).heat,lane(s,id).lane];
const times=s=>s.events.E50.entries.map(r=>r.seed_time);
const initial=await rows();
assert.deepEqual(place(initial,'E50-S004'),[2,3]);
assert.deepEqual(place(initial,'E50-S007'),[1,5]);
assert.deepEqual(place(initial,'E50-S001'),[2,5]);
assert.deepEqual(place(initial,'E50-S012'),[1,6]);
assert.deepEqual(place(initial,'E100-S014'),[1,4]);
assert.deepEqual(place(initial,'E100-S013'),[2,1]);
assert.equal(await p.locator('section').count(),2);
console.log('Seed order, unseeded entries, distinct swimmers OK');
await click('#E50-S007 strong');
await p.fill('#time','00:60.07');
await click('#apply');
assert.match(await p.innerText('#timeError'),/00 to 59/);
assert.equal(lane(await rows(),'E50-S007').seed_time,'00:36.15');
await p.fill('#time','00:29.03');await click('#apply');
const corrected=await rows();
assert.equal(lane(corrected,'E50-S007').seed_time,'00:29.03');
assert.equal(lane(corrected,'E50-S001').seed_time,'00:32.40');
assert.deepEqual(corrected.events.E100,initial.events.E100);
assert.deepEqual(place(corrected,'E50-S007'),[1,5]);
await click('#reseed');await click('#confirm');
assert.deepEqual(place(await rows(),'E50-S007'),[2,3]);
await click('#undo');
assert.deepEqual((await rows()).events.E50.entries,corrected.events.E50.entries);
await click('#redo');await click('#undo');
console.log('Invalid input blocked, hundredths, correction stable, explicit reseed and undo/redo OK');
const before=await rows();
await click('#E50-S007');await click('#move');
const opts=await p.locator('#destination option').allTextContents();
await p.selectOption('#destination',{index:opts.findIndex(t=>t.includes('S001'))});
await click('#commitMove');
assert.deepEqual(place(await rows(),'E50-S001'),[1,5]);
assert.deepEqual(place(await rows(),'E50-S007'),[2,5]);
await p.reload();await click('#undo');
assert.deepEqual((await rows()).events.E50.entries,before.events.E50.entries);
await click('#E50-S007');await click('#scratch');
let scratch=await rows();
assert.equal(lane(scratch,'E50-S007').status,'scratched');
assert.equal(lane(scratch,'E50-S007').lane,5);
await click('#vacant-1-5');
await p.selectOption('#pick','E50-S001');await click('#commitMove');
assert.deepEqual(place(await rows(),'E50-S001'),[1,5]);
await click('#undo');
assert.deepEqual((await rows()).events.E50.entries,scratch.events.E50.entries);
await click('#E50-S007');await click('#restore');
assert.equal(lane(await rows(),'E50-S007').status,'entered');
await click('#undo');
console.log('Cross-heat swap, reload, undo, scratch, vacancy, fill, restore OK');
await click('#event-E100');
await click('#E100-S001');await p.fill('#time','01:09.80');await click('#apply');
await click('#reseed');await click('#confirm');
assert.deepEqual(place(await rows(),'E100-S001'),[2,3]);
assert.deepEqual(place(await rows(),'E100-S004'),[2,4]);
assert.deepEqual((await rows()).events.E50.entries,scratch.events.E50.entries);
await click('#E100-S002');await p.fill('#time','01:11.');await click('#close');
await p.reload();await click('#E100-S002');
assert.equal(await p.inputValue('#time'),'01:11.');
await click('#close');
console.log('Equal times by entry ID, isolated events, draft reopened OK');
await p.evaluate(()=>{window.fired=0;window.print=()=>window.fired++});
await click('#print');assert.equal(await p.evaluate(()=>window.fired),1);
await p.pdf({path:dest+'sheets.pdf',format:'A4'});
await p.pdf({path:dest+'letter.pdf',format:'Letter'});
async function download(page,selector,name){
  const [file]=await Promise.all([page.waitForEvent('download'),page.click(selector)]);
  await file.saveAs(dest+name);
}
async function importFile(page,name){
  await page.click('#transfer');
  await page.setInputFiles('#file',dest+name);
  await page.click('#replace');
}
await click('#transfer');await download(p,'#json','handoff.json');await download(p,'#csv','handoff.csv');
const actual=JSON.parse(readFileSync(dest+'handoff.json','utf8'));
assert.deepEqual(actual,await rows());
const second=await fresh();
await importFile(second,'handoff.json');
await second.reload();
assert.deepEqual(await rows(second),actual);
await second.click('#E100-S002');
assert.equal(await second.inputValue('#time'),'01:11.');
await second.fill('#time','01:11.07');
await second.press('#time','Enter');
assert.equal(lane(await rows(second),'E100-S002').seed_time,'01:11.07');
await second.click('#transfer');await download(second,'#json','next.json');
const third=await fresh(320,568);
await importFile(third,'next.json');
assert.deepEqual(await rows(third),await rows(second));
await third.keyboard.press('Control+z');
assert.equal(lane(await rows(third),'E100-S002').seed_time,'01:10.50');
console.log('Native exports, cross-device continuation, second transfer and keyboard undo OK');
const old=await rows(third);
await third.click('#transfer');
await third.setInputFiles('#file',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});
await third.waitForSelector('#error');
assert.deepEqual(await rows(third),old);
await third.keyboard.press('Escape');
await third.evaluate(()=>{window.orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}});
await third.click('#E100-S001');await third.fill('#time','');await third.click('#apply');
assert.equal(await third.isVisible('#warning'),true);
await third.evaluate(()=>Storage.prototype.setItem=window.orig);
await third.click('#retry');
await third.reload();
assert.equal(lane(await rows(third),'E100-S001').seed_time,'');
console.log('Bad import, storage write failure, recovery, blank time OK');

assert.deepEqual(problems,[]);
}finally{await browser?.close();server.closeAllConnections();server.close()}

