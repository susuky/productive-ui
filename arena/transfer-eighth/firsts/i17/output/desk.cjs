const run = require('./browser.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const sample = JSON.parse(fs.readFileSync('input/sample.json'));
const note='Crème, “café” "2x"\nPañuelo.\n陳雨安';
const out='output/';
let p;
const key=k=>p.keyboard.press(k);
const type=t=>p.keyboard.type(t);
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const tab=async (selector,reverse=false)=>{
 for(let n=0;n<32;n++) {
  if(await p.locator(selector).evaluateAll(els=>els.includes(document.activeElement)))return;
  await key(reverse?'Shift+Tab':'Tab');
 }
 throw Error('Could not reach '+selector+' from '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,120)));
};
const activate=async(selector,reverse=false)=>{await tab(selector,reverse);await key('Enter')};
const enter=async(text)=>{await type(text);await key('Enter')};
const rowIds=()=>p.locator('tbody tr').evaluateAll(els=>els.map(el=>el.dataset.loan));
const count=async (selector,n)=>assert.equal(await p.locator(selector).count(),n,selector);
const download=async(selector,file)=>{
 const downloading=p.waitForEvent('download');await activate(selector);await (await downloading).saveAs(out+file);
};
const upload=async(file)=>{
 const choosing=p.waitForEvent('filechooser');await activate('#importWork');await(await choosing).setFiles(out+file);
};
async function desk({open,setRoot}) {
 p=await open(0);
 assert.deepEqual(await rowIds(),['L-008','L-007','L-006','L-005','L-004','L-003']);
 await activate('#newLoan');await count('#find:focus',1);
 await type('jamie');await count('#results button',2);
 await key('ArrowDown');await key('Enter');
 assert.match(await p.locator('#who').innerText(),/M-001/);
 await enter('T-001');
 await count('#results button:disabled',1);await count('#review:disabled',1);
 await key('Control+a');await type('Cordless');
 await count('#results button',3);await count('#results button:disabled',1);
 await key('ArrowDown');await key('Space');await key('ArrowDown');await key('Space');
 await count('#results button[aria-pressed=true]',2);
 await tab('#find',true);await key('Control+a');await enter('T-005');
 await enter('T-008');await count('#results button[aria-pressed=true]',4);
 await activate('#review');await count('#basket button',4);
 await tab('#note');await p.keyboard.insertText(note);
 await activate('#basket button[aria-label*="T-005"]',true);
 await count('#basket button',3);
 await activate('#member',true);
 await enter('M-007');assert.match(await p.locator('#who').innerText(),/M-007/);
 await count('#basket button',3);assert.equal(await p.locator('#note').inputValue(),note);
 await activate('#asset',true);await count('#results button[aria-pressed=true]',3);
 await enter('T-023');await key('Escape');
 await count('#basket button',3);assert.equal(await p.locator('#note').inputValue(),note);
 console.log('PASS cancel add-tools returns to original basket with unsaved note');
 await count('#due:focus',1);
 await type('12012026');
 console.log('Invalid due entered',await p.locator('#due').inputValue());
 await activate('#submitLoan');
 assert.equal(await read(),null);await count('#editor[open]',1);
 assert.equal(await p.locator('#due').evaluate(e=>e.validity.rangeUnderflow),true);
 console.log('PASS wrong date blocked, records untouched');
 await tab('#due'); await key('Home');await type('12262026');
 assert.equal(await p.locator('#due').inputValue(),'2026-12-26');
 await tab('#submitLoan');await p.screenshot({path:out+'review-desktop.png'});
 await key('Enter');
 const saved=await read();
 assert.deepEqual(saved.loans.slice(1),sample.loans);
 assert.deepEqual(saved.assets,sample.assets);assert.deepEqual(saved.members,sample.members);
 assert.equal(saved.asOf,sample.asOf);
 assert.deepEqual(saved.loans[0],{id:'L-009',memberId:'M-007',borrowedOn:'2026-12-14',dueOn:'2026-12-26',note,
  items:['T-002','T-003','T-008'].map(assetId=>({assetId,returnedOn:null}))});
 assert.deepEqual(saved.history,[{type:'checkout',loanId:'L-009'}]);
 await count('#newLoan:focus',1);
 console.log('PASS exact M-007 from two Jamies, unavailable T-001, two drills, removed T-005, reborrowed T-008, note, 3 items, 1 action');
 await key('Enter');await enter('M-003');
 await count('#results button[aria-pressed=true]',0);await count('#review:disabled',1);
 await enter('T-003');await count('#results button:disabled',1);
 await key('Escape');
 if(await p.locator('#editor[open]').count())await key('Escape');
 assert.deepEqual(await read(),saved);
 await activate('[data-view=overdue]');assert.deepEqual(await rowIds(),['L-005','L-003']);
 await activate('[data-view=partial]');assert.deepEqual(await rowIds(),['L-006']);
 await activate('[data-view=returned]');assert.deepEqual(await rowIds(),['L-002','L-001']);
 await activate('[data-view=all]');await tab('#search');await type('pena');assert.deepEqual(await rowIds(),['L-005']);
 await key('Control+a');await type('T-003');
 await activate('[aria-label^="Return "][aria-label*="T-003"]');
 const partial=await read();
 assert.deepEqual(partial.loans[0].items.map(i=>i.returnedOn),[null,sample.asOf,null]);
 assert.deepEqual(partial.history[1],{type:'return',loanId:'L-009',assetId:'T-003'});
 await p.reload();assert.deepEqual(await read(),partial);
 await activate('[data-view=partial]');assert.deepEqual(await rowIds(),['L-009','L-006']);
 await tab('#search');await type('creme');assert.deepEqual(await rowIds(),['L-009']);
 await p.screenshot({path:out+'partial-desktop.png'});
 console.log('PASS open, overdue, partial, returned, all, accent-insensitive search, next member and partial return after reload');
 await activate('#filesButton',true);
 await download('#exportWork','transfer.json');
 await download('#exportRows','transfer.csv');
 assert.deepEqual(JSON.parse(fs.readFileSync(out+'transfer.json')),partial);
 await p.context().close();
 p=await open(0);assert.equal(await read(),null);
 await activate('#filesButton');await upload('transfer.json');
 await p.locator('#files').waitFor({state:'hidden'});assert.deepEqual(await read(),partial);
 await p.reload();await activate('#undo');assert.deepEqual(await read(),saved);
 await p.reload();await activate('#undo');assert.deepEqual(await read(),sample);
 console.log('PASS full transfer after filtered export, imported into a fresh context, undo one return then one basket after reload');
 await p.context().close();
 setRoot('input/product');p=await open(0);
 await activate('#newLoan');await activate('#member');await type('M-009');await activate('#results button');
 await activate('#asset');await type('T-014');await activate('#results button');await tab('#note');await p.keyboard.insertText(note);
 await activate('#submitLoan');await activate('button[aria-label*="T-014"]');
 const previous=await read();assert.equal(previous.history.length,2);
 setRoot('site');await p.reload();assert.deepEqual(await read(),previous);
 await activate('#undo');assert.equal((await read()).loans[0].items[0].returnedOn,null);
 await activate('#undo');assert.deepEqual(await read(),sample);
 console.log('PASS in-place upgrade on exact original storage key with checkout and return history from unmodified product');
}
run(async env=>{
 try{await desk(env)}catch(error){
  console.error(error);if(!p.isClosed()) {
   console.log('Focus',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,150)));
   const file='desk-failure-'+Date.now()+'.png';await p.screenshot({path:out+file});console.log('Retained',file);
  }process.exitCode=1;
 }
});
