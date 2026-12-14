const run=require('./browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const sample=require('../input/sample.json');
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const key=(p,k)=>p.keyboard.press(k),type=(p,s)=>p.keyboard.type(s);
const tab=async(p,selector)=>{
  for(let i=0;i<70;i++){
    if(await p.evaluate(s=>document.activeElement.matches(s),selector))return;
    await key(p,'Tab');
  }
  throw Error('Could not tab to '+selector);
};
const act=async(p,s)=>{await tab(p,s);await key(p,'Enter')};
const wait=(p,n)=>p.waitForFunction(n=>JSON.parse(localStorage.getItem('northbank:'+location.pathname))?.history.length===n,n);
const add=async(p,member,ids)=>{
  await key(p,'n');await type(p,member);await key(p,'Enter');
  for (const id of ids){await type(p,id);await key(p,'Enter');}
  await tab(p,'#note');await p.keyboard.insertText('Spare charger\n台北');await tab(p,'#submitLoan');
};
run(async({open,shot,url})=>{
 let before=true;
 const p=await open(1440,900,async page=>{
   await page.route('**/local/library/**',async route=>{
     if(!before)return route.fallback();
     const name=route.request().url().split('/').at(-1)||'index.html';
     if(!['index.html','sample.js','style.css','app.js'].includes(name))return route.abort();
     await route.fulfill({path:'input/product/'+name});
   });
 });
 await act(p,'#newLoan');await act(p,'#member');await type(p,'M-003');await act(p,'#results button');
 await act(p,'#asset');await type(p,'T-023');await act(p,'#results button');
 await tab(p,'#note');await p.keyboard.insertText('Original note\nCafé');await act(p,'#submitLoan');
 await wait(p,1);
 const original=await state(p);
 before=false;await p.reload();assert.deepEqual(await state(p),original);
 assert.match(await p.locator('[data-loan="L-009"]').innerText(),/T-023/);
 console.log('Unmodified original checkout read after update at',url,'using same storage key, exact original record and history');
 await act(p,'#undo');await wait(p,0);assert.deepEqual((await state(p)).loans,sample.loans);
 await act(p,'#redo');await wait(p,1);assert.deepEqual(await state(p),original);
 console.log('Original checkout undone then redone exactly');
 const other=await p.context().newPage();other.setDefaultTimeout(3000);await other.goto(url);
 await add(p,'M-002',['T-009','T-011']);
 await add(other,'M-007',['T-009','T-012']);
 await Promise.all([key(p,'Enter'),key(other,'Enter')]);await wait(p,2);
 const stored=await state(p);
 const stalled=stored.loans[0].memberId==='M-002'?other:p;
 await stalled.locator('#editError').waitFor({state:'visible'});
 assert.equal(stored.loans.length,10);
 assert.equal(stored.loans.filter(l=>l.items.some(i=>i.assetId==='T-009'&&!i.returnedOn)).length,1);
 assert.equal(await stalled.locator('#submitLoan').isDisabled(),true);
 assert.equal(await stalled.locator('#note').inputValue(),'Spare charger\n台北');
 console.log('Two simultaneous overlapping checkouts, exactly one committed. Losing draft kept and identified conflict',await stalled.locator('#editError').innerText());
 await act(stalled,'#chosen button');await act(stalled,'#submitLoan');await wait(stalled,3);
 assert.equal((await state(stalled)).loans[0].items.length,1);
 assert.deepEqual((await state(stalled)).loans.slice(2),original.loans);
 console.log('Conflict removed, remaining item lent, no lost updates');
 await other.close();await p.context().close();
 const clean=await open(1440,900,page=>page.addInitScript(()=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(...args){Storage.prototype.setItem=set;throw new DOMException('Full','QuotaExceededError')};
 }));
 await add(clean,'M-011',['T-018','T-019']);await key(clean,'Enter');
 await clean.locator('#editError').waitFor({state:'visible'});
 assert.equal(await state(clean),null);assert.equal(await clean.locator('#note').inputValue(),'Spare charger\n台北');
 await key(clean,'Enter');await wait(clean,1);
 assert.equal((await state(clean)).loans[0].items.length,2);
 console.log('Injected first localStorage write error, draft intact, retry committed both items once');
 const f=await open(320,480);
 const tap=selector=>f.locator(selector).first().tap();
 await tap('#newLoan');await tap('#people button');await tap('#results button:nth-child(2)');await tap('#review');
 await tap('#chosen button');
 assert.equal(await f.locator('#submitLoan').isDisabled(),true);
 await tap('#asset');await tap('#results button:nth-child(2)');await tap('#review');await tap('#submitLoan');await wait(f,1);
 console.log('320 touch, removed final item, blocked empty, add tools, completed single loan');
});
