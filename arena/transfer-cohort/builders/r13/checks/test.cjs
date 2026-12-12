const {chromium}=require('playwright'), assert=require('node:assert/strict'), fs=require('node:fs');
const supplied=JSON.parse(fs.readFileSync('app/mixtures.json','utf8'));
(async()=>{
const b=await chromium.launch({headless:true});
try {
const context=await b.newContext({viewport:{width:1366,height:820},offline:true,acceptDownloads:true});
const p=await context.newPage();p.setDefaultTimeout(2300);
const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
const url='file://'+process.cwd()+'/app/index.html';
const t=s=>p.textContent('#'+s), click=s=>p.click('#'+s), fill=(s,v)=>p.fill('#'+s,v), val=s=>p.inputValue('#'+s), key=k=>p.keyboard.press(k), save=async ext=>{
 await click('export');const event=p.waitForEvent('download');await click(ext);const f=await event; return fs.readFileSync(await f.path(),'utf8')
};
const upload=async text=>{await p.setInputFiles('#file',{name:'workshop.json',mimeType:'application/json',buffer:Buffer.from(text)});await p.waitForTimeout(100)};
const shot=name=>p.screenshot({path:'checks/'+name+'.png'});
await p.goto(url);await shot('desktop');
assert.equal(await t('totalS'),'100.10');assert.equal(await t('totalW'),'389.90');assert.equal(await t('remaining'),'19.90');
assert.deepEqual(await Promise.all(['s0','s1','s2','s3','w0','w1','w2','w3'].map(t)),['30.00','48.00','9.60','12.50','120.00','27.00','230.40','12.50']);
assert.deepEqual(JSON.parse(await save('json')),supplied);
console.log('PASS offline seed, per-row results, totals, exact JSON export');
await fill('c2','2.123456');await key('Tab');assert.equal(await val('c2'),'2.12');assert.equal(await t('s2'),'40.77');assert.equal(await t('s0'),'30.00');
await p.reload();await p.focus('#c2');assert.equal(await val('c2'),'2.123456');await key('Control+z');assert.equal(await t('remaining'),'19.90');await key('Control+Shift+z');assert.equal(await t('s2'),'40.77');await click('undo');
console.log('PASS duplicate names, raw precision, saved reload, keyboard undo/redo, toolbar undo');
await fill('stockV','100.1');assert.equal(await t('remaining'),'0.00');assert.equal(await p.isVisible('#problem'),false);
await fill('stockV','100.099');assert.equal(await t('remaining'),'<0.01');await fill('stockV','87');await key('Enter');assert.equal(await t('remaining'),'13.10');await shot('shortage');await click('undo');
await fill('c0','0');assert.equal(await t('s0'),'0.00');assert.equal(await t('w0'),'150.00');await key('Tab');await click('undo');
for(const [id,v] of [['v0','0'],['c1','-1'],['c2','13'],['stockC','0'],['stockC','2'],['stockV','-1'],['stockC','NaN']]){
 await fill(id,v);assert.equal(await p.isVisible('#problem'),true,id+' '+v);assert.equal(await p.isDisabled('#export'),true);await key('Escape');assert.equal(await t('remaining'),'19.90');
}
console.log('PASS shortage, sub-cent shortage, exact stock, zero concentration, invalid boundaries, Escape');
await click('add');await fill('newName','Blue wash');await fill('newNote','Table 5, "A"\nLéo');await fill('newC','12.51');await fill('newV','0');await p.click('#newForm .primary');assert.equal(await p.isVisible('#new'),true);
await fill('newC','12.5');await fill('newV','25.251');await key('Enter');
assert.equal(await t('s4'),'25.25');assert.equal(await t('w4'),'0.00');
const json=await save('json'), csv=await save('csv');assert.equal(JSON.parse(json).mixtures[4].volume,25.251);
assert(csv.includes('"Table 5, ""A""\nLéo"'));fs.writeFileSync('checks/itemized.csv',csv);
await p.click('[data-remove="2"]');await p.reload();assert.equal(await p.locator('.row').count(),4);await click('undo');assert.deepEqual(JSON.parse(await save('json')),JSON.parse(json));
await upload('{bad');assert.match(await t('toast'),/failed/);await upload(JSON.stringify({...supplied,stock:{...supplied.stock,concentration:0}}));assert.match(await t('toast'),/failed/);assert.deepEqual(JSON.parse(await save('json')),JSON.parse(json));
console.log('PASS add validation, 100% stock ratio, UTF-8 CSV, remove then reopen/undo, non-destructive invalid imports');
await upload(JSON.stringify({...supplied,mixtures:[]}));await p.reload();assert.equal(await t('remaining'),'120.00');assert.equal(await t('totalS'),'0.00');assert.equal(await p.isVisible('#empty'),true);await shot('empty');
await upload(json);assert.deepEqual(JSON.parse(await save('json')),JSON.parse(json));await p.reload();await click('undo');assert.equal(await p.isVisible('#empty'),true);await upload(JSON.stringify(supplied));await p.waitForTimeout(3000);
console.log('PASS empty workspace, import/export roundtrip, import undo after reopen');
for(const width of [1440,1195,1022,890,781,580,411,390,320]){
 await p.setViewportSize({width,height:width===320?680:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
 if([320,390,781].includes(width))await shot('width'+width);
}
await click('editStock');await fill('stockV','12');await key('Enter');assert.equal(await t('remaining'),'88.10');await shot('mobile-shortage');await click('editStock');
await click('add');await fill('newName','Sample');await fill('newC','0');await p.setViewportSize({width:320,height:370});await fill('newV','15');await p.click('#newForm .primary');assert.equal(await t('w4'),'15.00');assert.deepEqual(errors,[]);
console.log('PASS phone adjustments, 320x370 dialog, 9 width checks, no page errors');
const fail=await context.newPage();await fail.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error('quota exceeded')}});await fail.goto(url);assert(await fail.isVisible('#failure'));assert.equal(await fail.textContent('#totalS'),'100.10');console.log('PASS storage failure message and offline calculation');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
