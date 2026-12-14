const run = require('./browser.cjs');
const assert = require('node:assert/strict');
const sample = require('../input/sample.json');
const ids=sample.assets.filter(a=>!sample.loans.some(l=>l.items.some(i=>i.assetId===a.id&&!i.returnedOn))).map(a=>a.id);
run(async({open})=>{
 const p=await open(2);
 const cdp=await p.context().newCDPSession(p);
 const tap=sel=>p.locator(sel).tap();
 const text=async(sel,value)=>{await tap(sel);await p.keyboard.insertText(value)};
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
 const swipe=async()=>{
  const send=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:142,y}]});
  await send('touchStart',367);
  for(let j=1;j<=10;j++){await send('touchMove',367-j*23);await p.waitForTimeout(19)}
  await p.waitForTimeout(50);await send('touchEnd');await p.waitForTimeout(120);
 };
 try{
  await tap('#newLoan');await tap('#results button:has-text("M-003")');
  for(const id of ids){await text('#find',id);await tap('#results button:has-text("'+id+'")')}
  await tap('#review');assert.equal(await p.locator('#basket .item').count(),ids.length);
  assert.equal(await p.locator('#submitLoan').evaluate(b=>b.getBoundingClientRect().bottom<innerHeight),true);
  for(let n=0;n<7;n++){
   const visible=await p.locator('#note').evaluate(t=>t.getBoundingClientRect().bottom<420);
   if(visible)break;
   await swipe();
  }
  assert.ok(await p.locator('#note').evaluate(t=>t.getBoundingClientRect().bottom<420));
  await text('#note','Atelier d’été\nDeuxième jour.');await tap('#member');await text('#find','M-012');await tap('#results button');
  assert.equal(await p.locator('#basket .item').count(),ids.length);
  assert.equal(await p.locator('#note').inputValue(),'Atelier d’été\nDeuxième jour.');
  await tap('#submitLoan');
  let restored=await read();assert.equal(restored.loans[0].items.length,ids.length);assert.equal(restored.loans[0].memberId,'M-012');
  await tap('#newLoan');await tap('#results button:has-text("M-002")');
  assert.equal(await p.locator('#results button:enabled').count(),0);
  assert.ok(await p.locator('#review').isDisabled());
  await tap('#cancel');
  await tap('[aria-label*="Return Cable reel"]');assert.equal((await read()).loans[0].items.at(-1).returnedOn,sample.asOf);
  await tap('#undo');assert.deepEqual(await read(),restored);
  await tap('#undo');assert.deepEqual(await read(),sample);
  console.log('PASS touch 320 px, all',ids.length,'available tools reviewed, swiped to dates and note, changed member, no further tools available, returned final item, restored in 2 Undo steps.');
 }catch(error){
  console.error(error);await p.screenshot({path:'output/long-failure-'+Date.now()+'.png'});process.exitCode=1;
 }
});
