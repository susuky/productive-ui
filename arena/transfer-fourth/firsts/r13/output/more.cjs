const assert=require('node:assert/strict');
const original=require('../input/samples/round.json');
require('./serve.cjs')('site',async(b,url)=>{
const p=await b.newPage({viewport:{width:1180,height:720}});
p.setDefaultTimeout(1500);await p.goto(url);
await p.click('#add');await p.click('#exact');
await p.fill('#name','測試');await p.fill('#x','899.999');await p.fill('#y','0.2');await p.click('#save');
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage)[0])).work);
const before=await state();
for(const patch of [{selectedId:'nonexistent'},{view:{...original.view,layer:'invalid'}},{points:[original.points[0],original.points[0]]},{points:[{...original.points[2],x:'350.125'}]}]){
 const obj={...original,...patch};
 await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 await p.waitForSelector('#confirm[open]');assert.equal(await p.textContent('#prompt'),'匯入失敗');await p.click('#cancelImport');assert.deepEqual(await state(),before);
}
console.log('Invalid selection, layer, duplicate ID and non-numeric X rejected, current work untouched');
await p.keyboard.press('Control+z');assert.equal((await state()).points.length,0);await p.keyboard.press('Control+Shift+z');assert.deepEqual((await state()).points,before.points);
const prev=await state();
await p.setViewportSize({width:390,height:730});await p.waitForTimeout(160);assert.deepEqual(await state(),prev);
await p.click('#home');await p.click('#expand');await p.click('#expand');
await p.click('#add');await p.keyboard.press('Enter');await p.waitForSelector('#editor[open]');await p.keyboard.press('Escape');
console.log('Exact entry at venue edge, keyboard undo + redo, resize, list expand/collapse and keyboard map selection');
});
