const fs=require('fs');
const sample=require('../input/sample.json');
const {strict:assert}=require('assert');
const load=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
async function chooseIn(p,query){await p.fill('#find',query); await p.click('#results button')}
require('./run.cjs')(async({open,snap})=>{
 const p=await open(320);
 const imported=structuredClone(sample);
 imported.asOf='2026-12-29';imported.branch='Café 3';imported.members[0].email='desk@example.test';
 imported.loans[0].items[0].kit='盤';imported.assets[0].case='red';imported.loans[0].other=['1','2'];
 await p.tap('#filesButton');await p.setInputFiles('#upload',{name:'another.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(imported))});
 await p.waitForSelector('#files',{state:'hidden'});await p.reload();assert.deepEqual(await load(p), imported);
 await p.tap('#newLoan');await chooseIn(p,'m-008');await chooseIn(p,'T-003');await p.tap('#review');assert.equal(await p.inputValue('#borrowed'),'2026-12-29');assert.equal(await p.inputValue('#due'),'2027-01-05');
 await p.fill('#borrowed','2026-12-30');await p.tap('#submitLoan');assert.deepEqual(await load(p),imported);
 await p.fill('#borrowed','2026-12-29');await p.tap('#submitLoan');await p.waitForSelector('#editor',{state:'hidden'});
 await p.locator('tr[data-loan=L-009] .return').tap();await p.waitForSelector('tr[data-loan=L-009]',{state:'detached'});
 await p.tap('#newLoan');await chooseIn(p,'m-009');await chooseIn(p,'T-003');await p.tap('#review');await p.tap('#submitLoan');await p.waitForSelector('#editor',{state:'hidden'});
 const workspace=await load(p);
 assert.equal(workspace.loans[0].items[0].returnedOn,null);
 assert.equal(workspace.loans[1].items[0].returnedOn,imported.asOf);
 assert.deepEqual(workspace.loans.slice(2),imported.loans);
 await p.tap('#filesButton');const [dl]=await Promise.all([p.waitForEvent('download'),p.tap('#exportWork')]);
 await dl.saveAs('output/reloan.json');
 assert.deepEqual(JSON.parse(fs.readFileSync('output/reloan.json')),workspace);
 const clean=await open(1440);await clean.click('#filesButton');await clean.setInputFiles('#upload','output/reloan.json');await clean.waitForSelector('#files',{state:'hidden'});
 for(const i of [2,1,0]) {
   await clean.reload();await clean.click('#undo');
   await clean.waitForFunction(i=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)).history.length===i,i);
 }
 assert.deepEqual(await load(clean),imported);
 console.log('PASS extra nested fields and working date round-trip, next-year due, invalid future checkout unchanged, return/re-lend same tool, actual download to other browser, reload before each of three Undo actions restored enriched workspace.');
})
