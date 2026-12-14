const {run}=require('./browser.cjs');
const fs=require('fs');
run(async({page,sizes,assert})=>{
 const p=await page(sizes[2]);
 const session=await p.context().newCDPSession(p);
 async function swipe(x,y,to){
   const send=(type,ty)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:ty}]});
   await send('touchStart',y);
   for(let i=1;i<=8;i++){await send('touchMove',y+(to-y)*i/8);await p.waitForTimeout(15)}
   await send('touchEnd');await p.waitForTimeout(270);
 }
 const tap=s=>p.locator(s).tap();
 const shot=s=>p.screenshot({path:'output/settle-'+s+'.png'});
 const panel=async k=>{if(!await p.locator('#'+k).isVisible())await tap('[data-tab='+k+']')};
 const rows=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('receipt-matching:STUDIO-0327')).allocations);
 await swipe(147,463,334);await swipe(147,463,334);
 console.log('scrollTop',await p.locator('#receipts .list').evaluate(e=>e.scrollTop));
 assert(await p.locator('#receipts .list').evaluate(e=>e.scrollTop>0));
 assert(await p.locator('#slip').evaluate(e=>e.getBoundingClientRect().top>=0));
 await shot('scrolled');
 for(const [r,i,amount] of [[906,2405,12500],[904,2404,33875],[903,2403,20000],[905,2403,6000],[902,2402,17500],[901,2401,45000]]){
   await panel('receipts');await tap('[data-id=PAY-'+r+']');
   await panel('invoices');await tap('[data-id=INV-'+i+']');
   await tap('#max');
   assert.equal(await p.locator('#amount').inputValue(),(amount/100).toFixed(2));
   await tap('#allocate');
   assert.deepEqual((await rows()).at(-1),{receiptId:'PAY-'+r,invoiceId:'INV-'+i,amountCents:amount});
 }
 assert.equal(await p.locator('#invoices [data-state=Full]').count(),5);
 assert.equal(await p.locator('#receipts [data-state=Full]').count(),5);
 assert.equal(await p.locator('#receipts [data-state=Partial]').count(),1);
 assert.equal(await p.locator('#sum').textContent(),'$1,348.75');
 assert.match(await p.locator('#from').innerText(),/50\.00/);
 await shot('done');
 await panel('allocations');
 await shot('log');await swipe(176,463,361);
 await tap('.match:nth-child(6)');
 await tap('#remove');
 assert.equal((await rows()).length,5);
 await p.reload();await tap('#undoBtn');assert.equal((await rows()).length,6);
 await panel('allocations');await shot('restored');
 await tap('#filesBtn');
 const [download]=await Promise.all([p.waitForEvent('download'),tap('#csvBtn')]);
 await download.saveAs('output/settle.csv');
 assert.equal(fs.readFileSync('output/settle.csv','utf8').trim().split('\r\n').length,7);
 await p.context().close();
 console.log('PASS 320x480 touch swipe, all six matches with decimal cents, every invoice paid, $50 left on PAY-901, remove oldest, reload and undo, CSV.');
});
