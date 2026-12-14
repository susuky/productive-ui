const run=require('./browser.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
const wait=(p,n)=>p.waitForFunction(n=>JSON.parse(localStorage.getItem('northbank:'+location.pathname))?.history.length===n,n);
async function load(p,file,n) {
  await p.locator('#filesButton').tap();
  const ready=p.waitForEvent('filechooser');
  await p.locator('#importWork').tap();
  await (await ready).setFiles(file);
  await wait(p,n);
}
async function swipe(p,selector) {
  const box=await p.locator(selector).boundingBox();
  const s=await p.context().newCDPSession(p);
  const send=(type,ratio)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width-10,y:box.y+box.height*ratio}]});
  await send('touchStart',.92);
  for(let i=1;i<=8;i++) {await send('touchMove',.92-i*.10);await p.waitForTimeout(24);}
  await send('touchEnd');await s.detach();
  await p.waitForFunction(selector=>document.querySelector(selector).scrollTop>0,selector);
}
run(async({open,shot})=>{
  const phone=await open(320,480);
  const tap=async s=>phone.locator(s).first().tap();
  const desktopJSON='output/second-1440.json';
  const before=JSON.parse(fs.readFileSync(desktopJSON,'utf8'));
  await load(phone,desktopJSON,2);
  assert.deepEqual(await state(phone),before);
  await tap('#undo');await wait(phone,1);
  await tap('#newLoan');await phone.keyboard.type('M-012');await tap('#people button');
  await swipe(phone,'#results');
  console.log('Native touch scroll on tool list',await phone.locator('#results').evaluate(el=>el.scrollTop));
  const ids=['T-008','T-009','T-011','T-012','T-013','T-014'];
  for (const id of ids) {
    await tap('#find');await phone.keyboard.type(id);await tap('#results button');
  }
  await tap('#review');
  await swipe(phone,'.paper');
  console.log('Native touch scroll on review',await phone.locator('.paper').evaluate(el=>el.scrollTop));
  await tap('#note');await phone.keyboard.insertText('Line 1\nLigne deux — café');
  await tap('#chosen .item:last-child button');
  await tap('#submitLoan');await wait(phone,2);
  const data=await state(phone);
  assert.deepEqual(data.loans[0].items.map(i=>i.assetId),ids.slice(0,-1));
  assert.equal(data.loans[0].note,'Line 1\nLigne deux — café');
  assert.equal(data.loans[1].items[0].returnedOn,null);
  assert.deepEqual(data.loans.slice(2),before.loans.slice(1));
  console.log('320 corrected sixth selection near end of basket and committed five while preserving previous transferred loan and unrelated records');
  await tap('#filesButton');const d=phone.waitForEvent('download');await tap('#exportWork');await (await d).saveAs('output/continuation.json');
  const fresh=await open(390,640);await load(fresh,'output/continuation.json',2);await fresh.reload();assert.deepEqual(await state(fresh),data);
  await fresh.locator('[data-asset="T-012"]').tap();await wait(fresh,3);
  const changed=await state(fresh);
  assert.deepEqual(changed.loans[0].items.map(i=>i.returnedOn),[null,null,null,data.asOf,null]);
  assert.deepEqual(changed.loans.slice(1),data.loans.slice(1));
  console.log('Desktop original JSON → 320 fresh context → second real JSON → 390 fresh context; reopened and returned fourth item of five, neighbors unchanged');
  await fresh.locator('#undo').tap();await wait(fresh,2);await fresh.locator('#undo').tap();await wait(fresh,1);await fresh.locator('#undo').tap();await wait(fresh,0);
  assert.deepEqual((await state(fresh)).loans,require('../input/sample.json').loans);
  await fresh.reload();
  for(let i=1;i<=3;i++){await fresh.locator('#redo').tap();await wait(fresh,i);}
  assert.deepEqual(await state(fresh),changed);
  console.log('Undid all three imported/local actions, reloaded, replayed all three with exact native content');
});
