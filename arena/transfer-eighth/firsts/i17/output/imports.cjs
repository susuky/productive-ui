const run = require('./browser.cjs');
const assert = require('node:assert/strict');
const sample = require('../input/sample.json');
const fs = require('node:fs');
const bad=structuredClone(sample);bad.loans[1].items[0].assetId='T-016';
const wrongUndo=structuredClone(sample);
wrongUndo.loans[1].items[0].assetId='T-008';
wrongUndo.history=[{type:'return',loanId:'L-006',assetId:'T-008'}];
const extra=structuredClone(sample);
extra.asOf='2026-12-15';extra.remark='Bibliothèque A';
extra.assets[3].shelf='B4';extra.members[2].preferredName='Mei';extra.loans[0].extraNote='Fixtures';extra.loans[1].items[0].counted=true;
const cases=[['duplicate open copy',bad],['inconsistent Undo that would lend T-008 twice',wrongUndo],['invalid JSON','{oops'],['empty loan',{...sample,loans:[{...sample.loans[0],items:[]}]}],['missing borrower',{...sample,members:[]}],['unknown undo target',{...sample,history:[{type:'checkout',loanId:'L-015'}]}]];
run(async({open})=>{
 const p=await open(2);
 const tap=sel=>p.locator(sel).tap();
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
 async function upload(data){
  const chooser=p.waitForEvent('filechooser');await tap('#importWork');
  const file={name:'library.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))};
  await (await chooser).setFiles(file);await p.waitForTimeout(100);
 }
 await tap('#filesButton');await upload(extra);assert.deepEqual(await read(),extra);await p.reload();
 assert.equal(await p.locator('#asOf').innerText(),extra.asOf);
 await tap('#filesButton');
 for(const [description,data] of cases){
  await upload(data);
  const current=await read();
  if(JSON.stringify(current)!==JSON.stringify(extra)){
   console.error('FAIL',description,'replaced previous workspace; T-016 found on',current.loans.filter(l=>l.items.some(i=>i.assetId==='T-016'&&!i.returnedOn)).map(l=>l.id));
   await p.screenshot({path:'output/import-failed-'+Date.now()+'.png'});process.exitCode=1;return;
  }
  assert.ok((await p.locator('#fileError').innerText()).length);
  if(description==='duplicate open copy')await p.screenshot({path:'output/import-fixed.png'});
  console.log('PASS retained existing records after',description);
 }
 await tap('[data-close]');
 await tap('button[aria-label*="T-016"]');
 let result=await read();assert.equal(result.loans[0].items[0].returnedOn,extra.asOf);
 await tap('#undo');assert.deepEqual(await read(),extra);
 await tap('#filesButton');const downloading=p.waitForEvent('download');await tap('#exportWork');
 await(await downloading).saveAs('output/extra.json');assert.deepEqual(JSON.parse(fs.readFileSync('output/extra.json')),extra);
 console.log('PASS changed working date, extra fields, phone import, return, undo, phone export');
});
