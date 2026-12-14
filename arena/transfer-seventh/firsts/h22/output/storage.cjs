const {run}=require('./browser.cjs');
run(async({page,sizes,assert,input})=>{
 const p=await page(sizes[0]);
 const press=k=>p.keyboard.press(k);
 const value=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('receipt-matching:STUDIO-0327')));
 async function focus(selector){
   for(let i=0;i<40;i++){
     if(await p.evaluate(s=>document.activeElement.matches(s),selector))return;
     await press('Tab');
   }
   throw Error('Tab navigation: '+selector);
 }
 const status=s=>p.evaluate(s=>document.activeElement.matches(s),s);
 const capture=name=>p.screenshot({path:'output/storage-'+name+'.png'});
 await focus('#receipts input');
 await p.keyboard.type('workshop deposit');
 await press('Enter');assert(await status('[data-id=PAY-903]'));
 await press('Enter');assert(await status('[data-id=INV-2402]'));
 await press('ArrowDown');assert(await status('[data-id=INV-2403]'));
 await capture('arrow');
 await press('Enter');assert(await status('#amount'));
 await p.keyboard.type('109.07');
 await p.evaluate(()=>{
   window.originalSet=Storage.prototype.setItem;
   Storage.prototype.setItem=()=>{throw new DOMException('quota','QuotaExceededError')};
 });
 await press('Enter');
 assert.deepEqual(await value(),input);
 assert.equal(await p.locator('#amount').inputValue(),'109.07');
 assert.match(await p.locator('#message').innerText(),/Could not save/);
 await capture('blocked');
 await p.evaluate(()=>Storage.prototype.setItem=window.originalSet);
 await press('Enter');
 let saved=await value();
 assert.deepEqual(saved.allocations,[{receiptId:'PAY-903',invoiceId:'INV-2403',amountCents:10907}]);
 await p.reload();assert.deepEqual(await value(),saved);
 await focus('#undoBtn');await press('Enter');assert.deepEqual((await value()).allocations,[]);
 await focus('#redoBtn');await press('Enter');assert.deepEqual(await value(),saved);
 console.log('PASS Keyboard search to first matching receipt, same-client choice, ArrowDown workshop, Enter, failed storage keeps all original records and input, retry, reload and undo/redo');
 await focus('.match');await press('Enter');
 assert.equal(await p.locator('#amount').inputValue(),'109.07');
 await press('Enter');
 assert.deepEqual(await value(),saved);
 await focus('.match');await press('Enter');
 await focus('[data-id=INV-2402]');await press('Enter');
 await press('Enter');
 assert.equal((await value()).allocations[0].invoiceId,'INV-2402');
 await p.reload();await focus('#undoBtn');await press('Enter');assert.deepEqual((await value()).allocations,saved.allocations);
 await capture('restored');
 console.log('PASS No-op edit, reassign invoice, reload and restore exact original allocation');
 const other=await p.context().newPage();await other.goto(p.url());
 await focus('#redoBtn');await press('Enter');
 await other.waitForFunction(()=>document.querySelector('.match code').textContent.includes('INV-2402'));
 assert.equal(await other.locator('#count').innerText(),'1');
 await other.close();
 console.log('PASS Second tab updates after redo');
 await p.context().close();
});
