require('./harness.cjs')(async({create,snap,fs,assert})=>{
 const p=await create();p.on('filechooser',()=>{});
 const key=k=>p.keyboard.press(k);
 await key('Tab');await p.waitForTimeout(250);
 const source=JSON.parse(fs.readFileSync('output/handoff.json','utf8'));
 async function open(data){
   assert.equal(await p.evaluate(()=>document.activeElement.id),'open');
   const dialog=p.waitForEvent('filechooser');await key('Enter');
   await (await dialog).setFiles({name:'check.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
   await p.waitForTimeout(250);
 }
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('tandem:')))));
 await open(source);
 assert.deepEqual(await state(),source);
 for(const [name,patch] of [
   ['missing invoice',{invoiceId:undefined}],['unknown receipt',{receiptId:'PAY-000'}],['negative cents',{amountCents:-1}],['zero',{amountCents:0}],['fractional cent',{amountCents:0.5}],['overage',{amountCents:6001}]
 ]){
   const invalid=structuredClone(source);
   Object.assign(invalid.allocations.at(-1),patch);
   Object.assign(invalid.history.at(-1).allocation,patch);
   await open(invalid);
   assert.match(await p.locator('#notice').innerText(),/Could not open/);
   assert.deepEqual(await state(),source);
   assert.equal(await p.locator('dialog[open]').count(),0);
   console.log('PASS Invalid final entry ('+name+') rejected and previous ledger with history remains intact.');
 }
 await snap(p,'desktop-invalid-file');
 await key('Shift+Tab');await key('Enter');
 assert.equal((await state()).allocations.length,5);
 console.log('PASS Undo works after failed imports.');
 await p.context().close();
});
