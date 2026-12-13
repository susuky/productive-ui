
const {chromium}=await import('playwright');
const {default:AxeBuilder}=await import('@axe-core/playwright');
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
const {createServer}=await import('node:http');
const {readFile}=await import('node:fs/promises');
const server=createServer(async(req,res)=>{
 const file=req.url.split('/').pop()||'index.html';
 try{
 const body=await readFile('site/'+file);
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','svg':'image/svg+xml'})[file.split('.').pop()]||'text/html');
 res.end(body)
 }catch{res.writeHead(404).end()}
}).listen(0,'127.0.0.1');
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-gpu']});
try{
 const url=`http://127.0.0.1:${server.address().port}/at/path/`;

const {default:assert}=await import('node:assert/strict');
const context=await browser.newContext({viewport:{width:390,height:740},hasTouch:true});
const page=await context.newPage();
page.setDefaultTimeout(2500);
page.on('pageerror',e=>console.log('page error',e.message));
const tap=s=>page.tap(s);
const read=async p=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage)[0])));
const entry=(state,id)=>state.entries.find(r=>r.entry_id===id);
const placement=r=>[r.heat,r.lane];
const positions=state=>state.entries.map(placement);
const a='E50-S007',b='E50-S001';
await page.goto(url);
const original=await read(page);
assert.deepEqual(positions(original),[[2,5],[2,2],[1,3],[2,3],[2,6],[1,2],[1,5],[2,1],[2,4],[1,1],[1,4],[1,6],[2,2],[2,4],[2,6],[2,3],[2,5],[1,3],[2,1],[1,4]]);
console.log('All 20 original lane assignments match including NT');
await tap('[data-edit=E50-S007]');await page.fill('#time','00:61.00');await tap('#editor .primary');
assert(await page.isVisible('#error'));await page.fill('#time','00:29.06');await tap('#editor .primary');
let updated=await read(page);
assert.equal(entry(updated,a).seed_time,'00:29.06');assert.equal(entry(updated,b).seed_time,'00:32.40');
assert.deepEqual(positions(updated),positions(original));
console.log('Invalid seconds rejected, correction preserves positions, Ava IDs and hundredths');
await tap('#reseed');await tap('#apply');
assert.deepEqual(placement(entry(await read(page),a)),[2,3]);
await tap('#undo');assert.deepEqual(positions(await read(page)),positions(original));
await tap('[data-move=E50-S007]');await tap('[data-heat="2"][data-lane="5"]');
assert.deepEqual(placement(entry(await read(page),b)),[1,5]);
await tap('#undo');assert.deepEqual(positions(await read(page)),positions(original));
await page.reload();await tap('#redo');assert.deepEqual(placement(entry(await read(page),a)),[2,5]);await tap('#undo');
console.log('Reseed, cross-heat swap, undo and reload redo');
await tap('[data-edit=E50-S007]');await tap('#scratch');assert.equal(entry(await read(page),a).status,'scratched');
assert(await page.locator('.vacant').count()===1);
await tap('[data-move=E50-S001]');await tap('[data-heat="1"][data-lane="5"]');
await tap('#scratches [data-edit=E50-S007]');await tap('#restore');
await tap('[data-heat="2"][data-lane="5"]');
assert.deepEqual(placement(entry(await read(page),a)),[2,5]);await tap('#undo');
console.log('Scratch, fill vacancy, restore to open lane, undo');
await tap('[data-event=E100]');await tap('[data-edit=E100-S001]');await page.fill('#time','01:15.');
await page.reload();await tap('[data-edit=E100-S001]');assert.equal(await page.inputValue('#time'),'01:15.');await page.keyboard.press('Escape');
const before=await read(page);
assert.deepEqual(before.entries.slice(12),original.entries.slice(12));
console.log('Draft and event persist independently');
await tap('#files');
for(const [id,ext] of [['export','json'],['csv','csv']]){
 const [dl]=await Promise.all([page.waitForEvent('download'),tap('#'+id)]);await dl.saveAs('output/data.'+ext);
}
await page.keyboard.press('Escape');
await page.pdf({path:'output/sheets.pdf',format:'A4'});
const next=await (await browser.newContext()).newPage();next.setDefaultTimeout(2600);await next.goto(url);
await next.click('#files');
await next.setInputFiles('#load',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
await next.waitForSelector('#error');assert.deepEqual((await read(next)).entries,original.entries);
await next.setInputFiles('#load','output/data.json');await next.click('#apply');await next.reload();
assert.deepEqual(await read(next),before);
await next.click('[data-edit=E100-S001]');assert.equal(await next.inputValue('#time'),'01:15.');
await next.fill('#time','01:15.09');await next.click('#editor .primary');assert.equal(entry(await read(next),'E100-S001').seed_time,'01:15.09');
console.log('Actual JSON download restored in second context incl drafts and history, continued editing, bad import rejected');
await next.evaluate(()=>{window.setItemOriginal=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()}});
await next.click('#undo');assert(await next.isVisible('#failure'));
await next.evaluate(()=>Storage.prototype.setItem=window.setItemOriginal);await next.click('#retry');await next.reload();
assert.equal(entry(await read(next),'E100-S001').seed_time,'01:12.30');
console.log('Persistence failure, retry and reload');

}finally{await browser.close();server.close()}
