import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const b=await chromium.launch({headless:true});
const file=new URL('../app/index.html',import.meta.url).href;
const source=JSON.parse(fs.readFileSync('app/mixtures.json','utf8'));
let p;
async function fresh(){
 const c=await b.newContext({offline:true,hasTouch:true});
 p=await c.newPage();p.setDefaultTimeout(2200);
 p.on('pageerror',e=>{throw e});await p.goto(file)
}
const text=s=>p.locator(s).textContent(),fill=(n,v)=>p.fill('[name="'+n+'"]',v),click=s=>p.click(s);
const download=async(ext,name)=>{
 await click('#export');const event=p.waitForEvent('download');await click('#'+ext);await(await event).saveAs('checks/'+name+'.'+ext)
}
const importFile=async file=>{await p.setInputFiles('#upload',file);await click('#save')};
await fresh();
assert.match(await text('#totals'),/100.10mLWater needed389.90mLStock left19.90mL/);
assert.deepEqual(await p.locator('.results strong').allTextContents(),['30.00mL','120.00mL','48.00mL','27.00mL','9.60mL','230.40mL','12.50mL','12.50mL']);
await download('json','source');assert.deepEqual(JSON.parse(fs.readFileSync('checks/source.json')),source);
console.log('populated totals and all 8 results + full JSON source OK')
await p.focus('#edit2');await p.keyboard.press('Enter');
for(const v of ['-1','12.51','abc','']){await fill('concentration',v);await click('#save');assert.ok(await text('#issue'))}
await fill('concentration','0');await fill('volume','0');await click('#save');assert.match(await text('#issue'),/greater/);
await fill('volume','10.005');await click('#save');
assert.match(await text('article:nth-child(3) .results'),/0.00mLWater10.01mL/);
await p.reload();await p.keyboard.press('Control+z');assert.match(await text('article:nth-child(3) .results'),/9.60mL/);
await click('#edit2');await click('#save');await p.reload();await click('#redo');
assert.match(await text('article:nth-child(3) .results'),/10.01mL/);await click('#undo');
console.log('invalid targets, zero, decimal half rounding, keyboard undo, unchanged save, reload and redo OK');
await click('#editStock');
for(const v of ['0','7']){await fill('concentration',v);await click('#save');assert.ok(await text('#issue'))}
await fill('concentration','12.5');await fill('available','100.09999');await click('#save');
assert.match(await text('#balance'),/shortage<0.01/);await click('#undo');
await click('#add');await fill('name','Blue wash');await fill('note','桌 "A", Léo\n& Mei');await fill('concentration','12.5');await fill('volume','123.456789123456789');await click('#save');
assert.match(await text('#balance'),/shortage103.56/);
await p.screenshot({path:'checks/shortage.png',fullPage:true});
await download('json','transfer');await download('csv','items');
const json=fs.readFileSync('checks/transfer.json','utf8');
assert.ok(json.includes('123.456789123456789'));assert.deepEqual(JSON.parse(json).mixtures.slice(0,4),source.mixtures);
console.log('stock validation, shortage below 0.01, max concentration, add, precision and untouched neighbors OK');
await fresh();await importFile('checks/transfer.json');await p.reload();await click('#edit4');assert.equal(await p.inputValue('[name=volume]'),'123.456789123456789');assert.equal(await p.inputValue('[name=note]'),'桌 "A", Léo\n& Mei');await p.keyboard.press('Escape');
await click('#undo');assert.equal(await text('#count'),'4');await click('#redo');
await p.setInputFiles('#upload',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"schemaVersion":1}')});
await p.waitForSelector('#issue:not(:empty)');await click('#cancel');assert.equal(await text('#count'),'5');
console.log('independent offline JSON import, reload, undo/redo and invalid import OK')
await p.setViewportSize({width:320,height:568});
for(let i=4;i>=0;i--)await p.locator('.remove').nth(i).tap();
await p.reload();assert.equal(await text('#count'),'0');assert.match(await text('#balance'),/120.00/);
await p.screenshot({path:'checks/empty.png'});await p.locator('#undo').tap();assert.equal(await text('#count'),'1');
await p.evaluate(()=>{window.original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}});
await p.locator('[data-action=volume]').tap({position:{x:7,y:14}});await fill('volume','175');await p.locator('#save').tap();assert.ok(await p.isVisible('#error'));
await p.evaluate(()=>Storage.prototype.setItem=window.original);await click('#retry');await p.reload();assert.ok(!await p.isVisible('#error'));assert.match(await text('.results'),/35.00mL/);
console.log('touch at 320, empty reload, restore, edge tap, save failure and retry OK');
await b.close()
