const run = require('./browser.cjs');
const assert = require('node:assert/strict');
const sample = require('../input/sample.json');
run(async({open,url})=>{
 const p=await open(0);
 const q=await p.context().newPage();await q.goto(url);
 const press=(page,key)=>page.keyboard.press(key);
 async function enter(page,text){await page.keyboard.type(text);await press(page,'Enter')}
 const to=async (page,sel,back=false)=>{
  for(let i=0;i<32;i++){
   if(await page.locator(sel+':focus').count())return;
   await press(page,back?'Shift+Tab':'Tab');
  }
  throw Error('focus missing '+sel);
 };
 const activate=async(page,sel,back)=>{await to(page,sel,back);await press(page,'Enter')};
 async function choose(page,member,assets) {
  await activate(page,'#newLoan');await enter(page,member);
  for(const asset of assets)await enter(page,asset);
  await activate(page,'#review');
 }
 const read=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
 await choose(p,'M-002',['T-004','T-009']);
 await to(p,'#note');await p.keyboard.insertText('Keep this draft.');
 await choose(q,'M-003',['T-009']);await activate(q,'#submitLoan');
 await p.locator('#submitLoan:disabled').waitFor();
 assert.match(await p.locator('#loanError').innerText(),/unavailable/i);
 const a=await read(p);assert.equal(a.loans.length,sample.loans.length+1);
 assert.equal(a.loans[0].items[0].assetId,'T-009');
 await activate(p,'[aria-label*="Remove Spirit level"]',true);
 assert.equal(await p.locator('#note').inputValue(),'Keep this draft.');
 await activate(p,'#submitLoan');
 const b=await read(p);assert.equal(b.loans.length,sample.loans.length+2);assert.deepEqual(b.loans.slice(1),a.loans);
 assert.deepEqual(b.loans[0].items,[{assetId:'T-004',returnedOn:null}]);assert.equal(b.loans[0].note,'Keep this draft.');
 console.log('PASS stale basket in second tab blocks duplicate copy, correction keeps member and note and both loans.');
 await activate(p,'#search');
 await p.keyboard.type('T-009');
 await activate(p,'button[aria-label*="Return Spirit level, 60"]');
 await choose(p,'M-001',['T-009']);await activate(p,'#submitLoan');
 const renewed=await read(p);
 assert.equal(renewed.loans[2].items[0].returnedOn,sample.asOf);
 assert.equal(renewed.loans[0].items[0].returnedOn,null);
 await p.reload();await activate(p,'#undo');await activate(p,'#undo');
 assert.deepEqual(await read(p),b);
 console.log('PASS reloan same physical copy, Undo removes latest checkout and restores previous outstanding item');
});
