import {chromium} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const server=http.createServer((req,res)=>{
 const file='site/'+req.url.split('/').pop();
 if(!fs.existsSync(file)||file.endsWith('/'))return res.writeHead(404).end();
 res.setHeader('Content-Type',({css:'text/css',html:'text/html',js:'text/javascript',svg:'image/svg+xml'})[file.split('.').pop()]||'text/plain');
 res.end(fs.readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/nested/index.html';
const browser=await chromium.launch({args:['--disable-gpu']});
const errors=[];
async function open(width=1360,height=880){
 const c=await browser.newContext({viewport:{width,height},hasTouch:width<600});
 const p=await c.newPage();
 p.setDefaultTimeout(2800);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.waitForSelector('.row');return p
}
const save=(p,name)=>p.screenshot({path:'output/'+name+'.png'});
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(localStorage.key(0))));
const row=(s,id)=>s.entries.find(e=>e.entry_id===id);
const click=(p,x)=>p.locator(x).first().click();
const audit=async(p,name)=>{
 const a=await p.evaluate(auditInterface);
 const axe=await new AxeBuilder({page:p}).analyze();
 console.log(name,a.findings.length,a.findings.slice(0,2),axe.violations.map(x=>[x.id,x.nodes.length,x.nodes[0]?.target]));
 fs.writeFileSync('output/'+name+'.json',JSON.stringify({audit:a,violations:axe.violations},null,2));
};
async function down(p,ext,stem='meet'){
 await click(p,'#export');
 const d=p.waitForEvent('download');
 await click(p,'#'+ext);
 const path='output/'+stem+'.'+ext;
 await (await d).saveAs(path);return path;
}
async function up(p,path){await p.setInputFiles('#file',path);await click(p,'#accept')}
try{
 const p=await open();
 const init=await state(p);
 const pairs=id=>init.entries.filter(e=>e.event_id===id).sort((a,b)=>a.heat-b.heat||a.lane-b.lane).map(e=>e.swimmer_id);
 console.log(pairs('E50'),pairs('E100'));
 await save(p,'desk');
 await audit(p,'initial');
 for(const w of [390,320]){
  const q=await open(w,568);await save(q,'phone'+w);
  await q.locator('#edit-E50-S007').tap();
  await save(q,'editor'+w);
  await audit(q,'edit'+w);
  await q.fill('#time','00:31.01');await click(q,'#editor .primary');
  assert.equal(row(await state(q),'E50-S007').seed_time,'00:31.01');
  await click(q,'#undo');assert.deepEqual((await state(q)).entries,init.entries);
  await click(q,'[data-event=E100]');await click(q,'[data-action=move]');
  await save(q,'move'+w);await audit(q,'move'+w);
  await click(q,'[data-action=close]');
  for(const factor of [2,{factor:2,includeRoot:false}]){
   await q.evaluate(enlargeText,factor);
   const audit=await q.evaluate(auditInterface);
   console.log('enlarged',w,factor,audit.findings.length,audit.findings[0],await q.evaluate(()=>document.body.scrollWidth));
   await save(q,'large'+w+(factor===2?'root':'fixed'));
   await q.evaluate(restoreText);
  }
  await q.context().close();
 }
 if(!process.argv.includes('full'))process.exitCode=0;
 else await workflow(p,init);
}finally{await browser.close();server.close();console.log('Browser errors',errors)}
async function workflow(p,init){
 const entry='E50-S007',same='E50-S001',neighbor='E100-S001';
 const changeTime=async(page,id,value)=>{
  await click(page,'#edit-'+id);
  await page.fill('#time',value);
  await page.locator('#time').press('Enter');
 };
 assert.equal(init.entries.length,20);
 assert.deepEqual(init.entries.filter(e=>e.event_id==='E50').sort((a,b)=>a.heat-b.heat||a.lane-b.lane).map(e=>e.swimmer_id),['S010','S006','S003','S011','S007','S012','S008','S002','S004','S009','S001','S005']);
 assert.deepEqual(init.entries.filter(e=>e.event_id==='E100').map(e=>[e.heat,e.lane]),[[2,2],[2,4],[2,6],[2,3],[2,5],[1,3],[2,1],[1,4]]);
 await changeTime(p,entry,'00:65.87');
 assert(await p.locator('#error').isVisible());
 assert.equal(row(await state(p),entry).seed_time,'00:36.15');
 await p.fill('#time','00:31.01');await p.locator('#time').press('Enter');
 const corrected=await state(p);
 assert.equal(row(corrected,entry).seed_time,'00:31.01');
 assert.equal(row(corrected,entry).lane,5);
 assert.equal(row(corrected,entry).heat,1);
 assert.deepEqual(row(corrected,same),row(init,same));
 assert.deepEqual(row(corrected,neighbor),row(init,neighbor));
 await click(p,'#row-E50-S007 [data-action="move"]');
 await click(p,'[data-heat="2"][data-lane="3"]');
 const swapped=await state(p);
 assert.equal(row(swapped,entry).lane,3);
 assert.equal(row(swapped,'E50-S004').heat,1);
 assert.equal(row(swapped,'E50-S004').lane,5);
 await p.reload();
 await click(p,'#undo');
 assert.deepEqual((await state(p)).entries,corrected.entries);
 await changeTime(p,entry,'00:31.01');
 await click(p,'#redo');
 assert.deepEqual((await state(p)).entries,swapped.entries);
 await click(p,'#row-E50-S001 [data-action="scratch"]');
 const sc=await state(p);
 assert.equal(row(sc,same).status,'scratched');
 assert.equal(row(sc,same).lane,5);
 assert.equal(row(sc,same).heat,2);
 assert.deepEqual(sc.originalEntries,init.originalEntries);
 await save(p,'scratch');await audit(p,'scratch');
 await click(p,'#row-E50-S008 [data-action="move"]');
 await click(p,'[data-heat="2"][data-lane="5"]');
 const filled=await state(p);
 assert.equal(row(filled,'E50-S008').lane,5);
 await click(p,'#row-E50-S001 [data-action="restore"]');
 await click(p,'[data-heat="2"][data-lane="1"]');
 assert.equal(row(await state(p),same).lane,1);
 await click(p,'#undo');
 await click(p,'#undo');
 assert.deepEqual((await state(p)).entries,sc.entries);
 await click(p,'#reseed');await click(p,'[data-action=seed]');
 assert.equal(row(await state(p),entry).lane,4);
 assert.equal(row(await state(p),same).status,'scratched');
 await click(p,'#undo');
 assert.deepEqual((await state(p)).entries,sc.entries);
 console.log('Seeding, times, identities, swap, scratch, restore, history, reseed PASS');
 await click(p,'[data-event=E100]');
 await click(p,'#row-E100-S014 [data-action="move"]');
 await click(p,'[data-heat="1"][data-lane="6"]');
 await click(p,'#edit-E100-S001');
 await p.fill('#time','01:12.');
 await p.reload();
 await click(p,'#edit-E100-S001');
 assert.equal(await p.inputValue('#time'),'01:12.');
 await p.keyboard.press('Escape');
 const current=await state(p);
 assert.deepEqual(current.entries.slice(0,12),sc.entries.slice(0,12));
 assert.equal(row(current,'E100-S014').lane,6);
 const json=await down(p,'json');
 assert.deepEqual(JSON.parse(fs.readFileSync(json)),current);
 await down(p,'csv');
 execFileSync('python3',['-c',`import csv,json
s=json.load(open('output/meet.json'))
c=list(csv.DictReader(open('output/meet.csv')))
assert len(c)==20 and c[1]['team']=='North, Masters'
for a,b in zip(s['entries'],c):
 assert all(str(v)==b[k] for k,v in a.items())
 assert b['original_seed_time']==next(e['seed_time'] for e in s['originalEntries'] if e['entry_id']==a['entry_id'])
 assert b['draft_seed_time']==s['drafts'].get(a['entry_id'],'')
`]);
 await p.pdf({path:'output/sheets.pdf',format:'A4'});
 const pdf=execFileSync('pdftotext',['-layout','output/sheets.pdf','-']).toString();
 fs.writeFileSync('output/sheets.txt',pdf);
 for(const s of ['00:31.01','00:32.40','North, Masters','Scratched','Vacant','100 m Freestyle','50 m Freestyle','01:12.30'])assert(pdf.includes(s),s);
 assert.equal(pdf.split('\f').filter(x=>x.trim()).length,2);
 console.log('Native downloads CSV and JSON, persisted draft, 2-page PDF PASS');
 const q=await open(390,670);
 await up(q,json);
 assert.deepEqual(await state(q),current);
 await click(q,'#edit-E100-S001');
 assert.equal(await q.inputValue('#time'),'01:12.');
 await q.fill('#time','01:12.01');await click(q,'#editor .primary');await q.reload();
 assert.equal(row(await state(q),neighbor).seed_time,'01:12.01');
 await click(q,'#undo');
 assert.deepEqual((await state(q)).entries,current.entries);
 await click(q,'#redo');
 await click(q,'[data-action="entries"]');
 await save(q,'roster');await audit(q,'roster');
 const next=await down(q,'json','next');
 const r=await open(320,568);
 await up(r,next);
 assert.deepEqual(await state(r),await state(q));
 await r.setInputFiles('#file',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await r.waitForSelector('dialog[open]');await click(r,'[data-action=close]');
 assert.deepEqual(await state(r),await state(q));
 await click(r,'[data-action=heats]');
 await changeTime(r,neighbor,'');
 assert.equal(row(await state(r),neighbor).seed_time,'');
 await r.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('Full')}});
 await changeTime(r,neighbor,'01:11.99');
 assert(await r.locator('#storage').isVisible());
 await r.evaluate(()=>{delete Storage.prototype.setItem});
 await r.reload();
 assert.equal(row(await state(r),neighbor).seed_time,'');
 await r.evaluate(()=>{window.old=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('Full')}});
 await changeTime(r,neighbor,'01:11.98');
 await r.evaluate(()=>{Storage.prototype.setItem=window.old});
 await click(r,'#retry');await r.reload();
 assert.equal(row(await state(r),neighbor).seed_time,'01:11.98');
 console.log('Two fresh transfers, malformed file, blank time, write failure, retry PASS');
 assert.deepEqual(errors,[]);
}
