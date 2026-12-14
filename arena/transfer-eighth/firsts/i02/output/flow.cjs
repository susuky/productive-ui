const fs=require('fs');
const sample=require('../input/sample.json');
const note='Crème brûlée, "R & B"\n週末前歸還。\nCase 1 & 2  ';
const getData=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const waitCommit=async p=>p.waitForSelector('#editor',{state:'hidden'});
const allRows=async p=>p.locator('#loans tr').evaluateAll(els=>els.map(e=>e.dataset.loan));
async function readDownload(page,selector){
 const [file] = await Promise.all([page.waitForEvent('download'),page.click(selector)]);
 const disk='output/'+file.suggestedFilename();
 await file.saveAs(disk);
 return disk;
}
async function importWorkspace(page,path){
 await page.click('#filesButton');
 const [fc]=await Promise.all([page.waitForEvent('filechooser'),page.click('#importWork')]);
 await fc.setFiles(path);
}
async function chooseByKeyboard(page,query){
 await page.keyboard.type(query);
 await page.keyboard.press('Enter');
}
const step=msg=>console.log(new Date().toISOString(),msg);
require('./run.cjs')(async ({open,snap,assert,root,data})=>{
 root('input/product');const p=await open();
 await p.click('#newLoan');await p.click('#member');await p.fill('#find','M-004');await p.click('#results button');await p.click('#asset');await p.fill('#find','T-013');await p.click('#results button');
 await p.fill('#note','Déjà vu\nLegacy, note');await p.click('#submitLoan');
 const legacy=await data();root('site');await p.reload();
 assert.deepEqual(await data(),legacy);assert.equal((await allRows(p))[0],'L-009');
 await p.click('#undo');await p.waitForSelector('#undo:disabled');
 assert.deepEqual(await data(),sample);step('Original saved loan and history survived same-key upgrade. Undo restored entire sample.');
 await p.fill('#search','Jamie');assert.deepEqual(await allRows(p),['L-006','L-004']);
 await p.fill('#search','pena');assert.deepEqual(await allRows(p),['L-005']);
 await p.fill('#search','M-001');assert.deepEqual(await allRows(p),['L-004']);
 await p.fill('#search','');
 for(const [filter,expected] of [['late',['L-005','L-003']],['partial',['L-006']],['returned',['L-002','L-001']],['current',['L-008','L-007','L-006','L-005','L-004','L-003']]]){
   await p.click('[data-view='+filter+']');assert.deepEqual(await allRows(p),expected);
 }
 step('Name, accent, ID search and initial open/overdue/partial/completed sets correct.');
 await p.keyboard.press('Alt+n');assert(await p.locator('#find:focus').count());
 await chooseByKeyboard(p,'Jamie');assert.equal(await p.locator('#results button').count(),2);
 await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
 assert.match(await p.locator('#borrower').innerText(),/M-007/);
 assert(await p.locator('#review').isDisabled());
 await chooseByKeyboard(p,'T-001');assert(await p.locator('#results button').isDisabled());
 await p.keyboard.press('Control+a');
 for(const id of ['T-002','T-003','T-007']) await chooseByKeyboard(p,id);
 await p.keyboard.press('Enter');
 await p.locator('#basket button').nth(1).press('Enter');
 await p.fill('#due','2026-12-13');await p.fill('#note',note);await p.keyboard.press('Control+Enter');
 assert(await p.isVisible('#editor'));assert.deepEqual(await data(),sample);
 await p.fill('#due','2026-12-24');await p.locator('#member').press('Enter');
 await chooseByKeyboard(p,'M-001');assert.equal(await p.inputValue('#due'),'2026-12-24');
 assert.equal(await p.inputValue('#note'),note);
 await p.locator('#asset').press('Enter');await chooseByKeyboard(p,'T-003');await p.keyboard.press('Control+Enter');
 assert.equal(await p.locator('#basket .item').count(),3);
 step('Keyboard duplicate member choice and correction, blocked tool, add/remove/add, date rejection and draft retention passed.');
 await p.evaluate(()=>{window.writeStorage=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}});
 await p.keyboard.press('Control+Enter');await p.waitForSelector('#editError:not(:empty)');
 assert.equal(await p.inputValue('#note'),note);assert.deepEqual(await data(), sample);
 await snap('save-retry');
 await p.evaluate(()=>Storage.prototype.setItem=window.writeStorage);
 await p.keyboard.press('Control+Enter');await waitCommit(p);
 const complete=await data();
 const created={id:'L-009',memberId:'M-001',borrowedOn:'2026-12-14',dueOn:'2026-12-24',note,items:['T-002','T-007','T-003'].map(assetId=>({assetId,returnedOn:null}))};
 assert.deepEqual(complete,{...sample,loans:[created,...sample.loans],history:[{type:'checkout',loanId:'L-009'}]});
 assert(await p.locator('#newLoan:focus').count());
 step('Simulated local quota failure preserved records and draft. Retry saved exactly one three-item loan and focused next-member action.');
 await p.keyboard.press('Enter');assert(await p.isVisible('#find'));assert.equal(await p.inputValue('#find'),'');
 await p.keyboard.press('Escape');
 await p.fill('#search','T-007');await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Enter');
 await p.waitForSelector('#loans .back');
 const transferred=await data();const expected=structuredClone(complete);
 expected.loans[0].items[1].returnedOn=sample.asOf;
 expected.history.push({type:'return',loanId:'L-009',assetId:'T-007'});
 assert.deepEqual(transferred,expected);await p.reload();assert.deepEqual(await data(),expected);
 await p.click('[data-view=late]');assert.deepEqual(await allRows(p),['L-005','L-003']);
 await p.click('#filesButton');
 const jsonPath=await readDownload(p,'#exportWork');const csvPath=await readDownload(p,'#exportRows');
 assert.deepEqual(JSON.parse(fs.readFileSync(jsonPath)),expected);
 step('One item returned by keyboard and preserved on reload. Download from overdue filter matches full JSON. CSV saved.');
 const clean=await open(390);assert.equal(await data(),null);await importWorkspace(clean,jsonPath);
 await clean.waitForSelector('#files',{state:'hidden'});assert.deepEqual(await data(),expected);
 await clean.reload();assert.deepEqual(await data(),expected);
 await clean.selectOption('#status','partial');assert.deepEqual(await allRows(clean),['L-009','L-006']);
 await snap('import-390');
 await clean.tap('#undo');await clean.waitForSelector('[data-loan=L-009] .back',{state:'detached'});
 assert.deepEqual(await data(),complete);
 await clean.reload();await clean.tap('#undo');await clean.waitForSelector('#undo:disabled');
 assert.deepEqual(await data(),sample);
 step('Fresh device JSON import, reload and Undo of return then checkout restored exact original library.');
 const invalid=structuredClone(sample);invalid.loans[0].items.push({assetId:'T-001',returnedOn:null});
 await importWorkspace(clean,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
 await clean.waitForSelector('#fileError:not(:empty)');assert.deepEqual(await data(),sample);
 await clean.tap('[data-close]');
 step('Conflicting import rejected without replacing existing records.');
 for(const width of [320,390]){
   const phone=await open(width);const pick=async value=>{await phone.fill('#find',value);await phone.tap('#results button')};
   await phone.tap('#newLoan');await phone.fill('#find','Jamie');
   await phone.locator('#results button').last().getByText('M-007').tap();
   await phone.fill('#find','drill');
   await phone.locator('#results button').nth(1).getByText('T-002').tap();
   await phone.locator('#results button').nth(2).tap({position:{x:3,y:30}});
   await phone.tap('#review');await phone.locator('#basket button').first().tap();
   await phone.locator('#basket button').tap();
   assert(await phone.locator('#submitLoan').isDisabled());
   await phone.evaluate(()=>document.querySelector('form').requestSubmit());
   assert.equal(await data(),null);
   await phone.tap('#asset');await pick('T-024');await pick('T-002');await phone.tap('#review');
   await phone.fill('#due','2026-12-27');await phone.fill('#note',note);
   await phone.tap('#member');await pick('M-003');await phone.tap('#submitLoan');await waitCommit(phone);
   const saved=await data();const loan=saved.loans[0];
   assert.deepEqual(loan.items.map(it=>it.assetId),['T-024','T-002']);assert.equal(loan.note,note);assert.equal(loan.memberId,'M-003');assert.equal(loan.dueOn,'2026-12-27');
   await phone.locator('tr[data-loan=L-009] .return').last().tap();
   await phone.waitForSelector('tr[data-loan=L-009] .back');
   await phone.selectOption('#status','partial');assert.deepEqual(await allRows(phone),['L-009','L-006']);
   await phone.locator('tr[data-loan=L-009] .return').tap();
   await phone.waitForSelector('tr[data-loan=L-009]',{state:'detached'});
   await phone.selectOption('#status','returned');assert.deepEqual(await allRows(phone),['L-009','L-002','L-001']);
   await phone.reload();await phone.tap('#undo');await phone.waitForSelector('tr[data-loan=L-009] .return');
   assert.equal((await data()).loans[0].items[0].returnedOn,null);assert.equal((await data()).loans[0].items[1].returnedOn,sample.asOf);
   await phone.tap('#newLoan');await pick('M-002');await pick('T-008');await phone.tap('#review');
   assert.equal(await phone.inputValue('#note'),'');await phone.tap('#submitLoan');await waitCommit(phone);
   assert.deepEqual((await data()).loans[0].items,[{assetId:'T-008',returnedOn:null}]);
   step(width+' touch ID and inside-edge taps, empty form, change member, final return, status, reload Undo, new single-item next member passed.');
 }
})
