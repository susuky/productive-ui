const run=require('./browser.cjs');
run(async({fresh,assert,fs})=>{
 const original=JSON.parse(fs.readFileSync('input/ledger.json','utf8'));
 const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(localStorage.key(0))));
 const p=await fresh(320,480);
 const plans=[[901,2401,'450.00'],[902,2402,'175.00'],[903,2403,'200.00'],[904,2404,'338.75'],[905,2403,'60.00'],[906,2405,'125.00']];
 for(const [receipt,invoice,max] of plans){
    await p.tap('[data-action=receipts]');
    await p.tap('[data-id=PAY-'+receipt+']');
    if(await p.isVisible('#review')){
      await p.tap('[data-action=closeReview]');
      await p.tap('[data-action=invoices]');
    }
    await p.tap('[data-id=INV-'+invoice+']');
    await p.tap('#useMax');
    assert.equal(await p.inputValue('#amount'),max);
    const box=await p.locator('#submit').boundingBox();
    console.log(receipt,invoice,max,'submit bottom',box.y+box.height);
    if(receipt===904)await p.screenshot({path:'output/multiline320.png'});
    await p.tap('#submit');
    assert.equal((await state(p)).allocations.at(-1).amountCents,Math.round(Number(max)*100));
 }
 const done=await state(p);
 assert.equal(done.allocations.length,6);
 assert.equal(done.allocations.reduce((sum,row)=>sum+row.amountCents,0),134875);
 await p.tap('[data-action=invoices]');
 assert.equal(await p.locator('#invoices .status.full').count(),5);
 await p.screenshot({path:'output/all-invoices320.png'});
 assert.equal(await p.locator('#receipts .status.full').count(),5);
 assert.equal(await p.locator('#receipts .status.partial').count(),1);
 assert.match(await p.textContent('[data-id=PAY-901] .values strong'),/^\$50\.00$/);
 await p.tap('[data-id=INV-2402]');
 await p.tap('[data-action=closeReview]');
 await p.tap('[data-action=receipts]');
 await p.tap('[data-id=PAY-901]');
 assert.ok(await p.isDisabled('#submit'));
 assert.deepEqual(await state(p),done);
 await p.tap('[data-action=closeReview]');
 await p.reload();
 await p.waitForSelector('[data-id=PAY-901]');
 for(let i=0;i<6;i++)await p.tap('nav .undo');
 assert.deepEqual(await state(p),original);
 await p.context().close();
 console.log('PASS 6 matching operations, 5 invoices fully allocated, $50 left, full invoice disabled, six reload-persistent undos');
 const d=await fresh(1440,900);
 for(const value of ['0.01','0.03','0.02']){
   await d.click('[data-id=PAY-904]');
   await d.click('[data-id=INV-2404]');
   await d.fill('#amount',value);
   await d.click('#submit');
 }
 const repeated=await state(d);
 assert.deepEqual(repeated.allocations.map(a=>a.amountCents),[1,3,2]);
 await d.click('#allocNav');
 await d.click('[data-action=remove][data-index="1"]');
 const removed=await state(d);
 assert.deepEqual(removed.allocations.map(a=>a.amountCents),[1,2]);
 const [file]=await Promise.all([d.waitForEvent('download'),d.click('.files [data-action=download]')]);
 await file.saveAs('output/removed.json');
 await d.context().close();
 const q=await fresh(1440,900);
 await q.setInputFiles('#openFile','output/removed.json');
 await q.waitForFunction(()=>document.querySelector('#allocationCount').textContent==='2');
 assert.deepEqual(await state(q),removed);
 await q.click('.heading .undo');
 assert.deepEqual(await state(q),repeated);
 await q.click('.heading .undo');
 assert.deepEqual((await state(q)).allocations.map(a=>a.amountCents),[1,3]);
 await q.click('#allocNav');
 await q.screenshot({path:'output/repeated1440.png'});
 await q.context().close();
 console.log('PASS repeated pair at cent precision, exported mid-list removal, fresh import, undo removal in order, second undo');
}).catch(e=>{console.error(e);process.exitCode=1});