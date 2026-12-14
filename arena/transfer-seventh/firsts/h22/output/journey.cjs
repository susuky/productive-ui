const fs=require('fs');
const {run}=require('./browser.cjs');
const tag=process.argv[2]||'walk';
const {strict:assert}=require('assert');
const input=JSON.parse(fs.readFileSync('input/ledger.json'));
const pay=n=>'[data-id="PAY-'+n+'"]';
const inv=n=>'[data-id="INV-'+n+'"]';
const allocation=(r,i,c)=>({receiptId:'PAY-'+r,invoiceId:'INV-'+i,amountCents:c});
const key='receipt-matching:STUDIO-0327';
const original=file=>{
  for(const field of Object.keys(input))if(!['allocations','history'].includes(field))assert.deepEqual(file[field],input[field]);
};
function driver(p,w){
 const phone=w!==1440;
 const shot=async name=>{await p.screenshot({path:'output/'+tag+'-'+w+'-'+name+'.png'})};
 async function focus(selector){
   for(let i=0;i<60;i++){
     if(await p.evaluate(sel=>document.activeElement.matches(sel),selector))return;
     await p.keyboard.press('Tab');
   }
   throw Error(selector+' not keyboard reachable');
 }
 async function press(s,point){
   if(phone)await p.locator(s).tap(point?{position:point}:{});
   else{await focus(s);await p.keyboard.press('Enter')}
 }
 async function type(s,text){
   if(phone)await p.locator(s).tap();
   else await focus(s);
   await p.keyboard.press('Control+a');
   await p.keyboard.press('Backspace');
   if(text)await p.keyboard.type(text);
 }
 async function panel(name){
    if(phone && !await p.locator('#'+name).isVisible())await press('[data-tab="'+name+'"]');
 }
 async function filter(k,n){
   await panel(k);await press('#'+k+' .status');await press('#'+k+' .options button:nth-child('+n+')')
 }
 async function json(){return await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)}
 async function save(ext,suffix){
   if(phone)await press('#filesBtn');
   const [d]=await Promise.all([p.waitForEvent('download'),press('#'+ext+'Btn')]);
   const name='output/'+tag+'-'+w+'-'+suffix+'.'+ext;
   await d.saveAs(name);console.log('saved',name,d.suggestedFilename());return name;
 }
 async function load(path){
   if(phone)await press('#filesBtn');
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),press('#openBtn')]);
   await chooser.setFiles(path);
   await p.waitForFunction(()=>document.querySelector('dialog').open||/Opened|Could not open/.test(document.querySelector('#message').textContent));
 }
 async function add(r,i,value){
   if(r){await panel('receipts');await press(pay(r))}
   if(i){await panel('invoices');await press(inv(i))}
   if(value==='max')await press('#max');
   else await type('#amount',value);
   await press('#allocate');
 }
 return {p,shot,press,type,panel,filter,json,save,load,add,focus};
}
async function desktop(page,size){
 const {p,shot,press,type,panel,filter,json,save,load,add,focus}=driver(await page(size),1440);
 assert.deepEqual(await json(),input);
 const error=async expected=>assert.match(await p.locator('#message.error').innerText(),expected);
 await press('#allocate');await error(/receipt and an invoice/);
 await press(pay(901));await type('#amount','12.34');await press('#allocate');await error(/invoice/);
 assert.deepEqual(await json(),input);
 await type('#invoices input','ari');
 assert.equal(await p.locator('#invoices .record:visible').count(),2);
 assert.match(await p.locator('#invoices .list').innerText(),/Print edition.*INV-2402.*Workshop.*INV-2403/s);
 await shot('ari');await press(inv(2402));
 assert.equal(await p.locator('#amount').inputValue(),'12.34');
 for(const invalid of ['','0','-1','4.','1.001','1e2','175.01','0.00','abc']){
   await type('#amount',invalid);await press('#allocate');
   await error(invalid==='175.01'?/175\.00/:/amount/);
   assert.deepEqual(await json(),input);
 }
 await shot('reject');
 await press('#invoices .clear');await press(inv(2401));
 await type('#amount','450.00');await p.keyboard.press('Enter');
 const a=allocation(901,2401,45000);
 assert.deepEqual((await json()).allocations,[a]);
 await press(inv(2403));
 await type('#amount','50.01');await press('#allocate');await error(/50\.00/);
 assert.deepEqual((await json()).allocations,[a]);
 await type('#amount','49.99');
 await type('#receipts input','unrelated');
 await type('#invoices input','print');
 assert.equal(await p.locator('#receipts .record:visible').count(),0);
 await press('#allocate');
 const b=allocation(901,2403,4999);
 assert.deepEqual((await json()).allocations,[a,b]);
 assert.equal(await p.locator('#receipts input').inputValue(),'unrelated');
 assert.equal(await p.locator('#invoices input').inputValue(),'print');
 await shot('filtered-commit');
 await press('#receipts .clear');await press('#invoices .clear');
 await add(903,null,'max');
 const c=allocation(903,2403,20000);
 assert.deepEqual((await json()).allocations,[a,b,c]);
 assert.match(await p.locator(inv(2403)).innerText(),/10\.01/);
 console.log('desktop invalid inputs, receipt split across invoices, second receipt, hidden pair and drafts passed');
 await filter('receipts',3);await filter('invoices',4);
 assert.equal(await p.locator('#receipts .record:visible').count(),1);
 assert(await p.locator(pay(901)).isVisible());
 assert(await p.locator(inv(2401)).isVisible());
 await shot('statuses');
 await p.reload();
 await press('#undoBtn');
 assert.deepEqual((await json()).allocations,[a,b]);
 await p.reload();
 await press('#redoBtn');
 assert.deepEqual((await json()).allocations,[a,b,c]);
 await press('.match:nth-child(2)');
 await type('#amount','50.01');await press('#allocate');await error(/50\.00/);
 assert.deepEqual((await json()).allocations,[a,b,c]);
 await type('#amount','50');await press('#allocate');
 assert.deepEqual((await json()).allocations,[a,{...b,amountCents:5000},c]);
 await press('#undoBtn');
 assert.deepEqual((await json()).allocations,[a,b,c]);
 await press('.match:nth-child(3)');await press('#remove');
 assert.deepEqual((await json()).allocations,[b,c]);
 await p.reload();await press('#undoBtn');
 assert.deepEqual((await json()).allocations,[a,b,c]);
 await press('#redoBtn');await press('#undoBtn');
 console.log('desktop correction, rejection, delete, reload and undo/redo passed');
 await filter('receipts',3);await type('#invoices input','catalog');
 const path=await save('json','transfer');
 const data=JSON.parse(fs.readFileSync(path));
 original(data);
 assert.deepEqual(data,await json());assert.equal(data.history.length,3);
 const csv=fs.readFileSync(await save('csv','transfer'),'utf8');
 assert.equal(csv,'receiptId,invoiceId,amountCents\r\nPAY-901,INV-2401,45000\r\nPAY-901,INV-2403,4999\r\nPAY-903,INV-2403,20000\r\n');
 const tampered={...data,allocations:[...data.allocations,allocation(905,2403,6000)]};
 const badPath='output/'+tag+'-bad.json';
 fs.writeFileSync(badPath,JSON.stringify(tampered));
 await load(badPath);await error(/Could not open/);assert.deepEqual(await json(),data);
 await load(path);await press('#cancelOpen');assert.deepEqual(await json(),data);
 console.log('downloaded JSON and CSV unfiltered, malformed import and cancel passed');
 await p.context().close();return path;
}
async function phone(page,size,path){
 const w=size[0];
 const {p,shot,press,type,panel,filter,json,save,load,add}=driver(await page(size),w);
 const imported=JSON.parse(fs.readFileSync(path));
 assert.deepEqual(await json(),input);
 await load(path);assert.deepEqual(await json(),imported);
 await p.reload();await press('#undoBtn');
 const first=imported.allocations.slice(0,-1);
 assert.deepEqual((await json()).allocations,first);
 await shot('import-undone');
 await press('#redoBtn');
 assert.deepEqual((await json()).allocations,imported.allocations);
 await press('#undoBtn');
 await panel('receipts');
 await press(pay(905),{x:10,y:25});
 await panel('invoices');
 if(!(await p.locator(inv(2403)).getAttribute('aria-pressed')==='true'))await press(inv(2403));
 await type('#amount','60.01');await press('#allocate');
 assert.equal(await p.locator('#message.error').count(),1);
 assert.deepEqual((await json()).allocations,first);
 await type('#amount','60.00');await press('#allocate');
 const full=[...first,allocation(905,2403,6000)];
 assert.deepEqual((await json()).allocations,full);
 await shot('continued');
 await panel('allocations');await press('.match:nth-child(1)');
 await type('#amount','55.09');await press('#allocate');
 assert.equal((await json()).allocations.at(-1).amountCents,5509);
 await p.reload();await press('#undoBtn');
 assert.deepEqual((await json()).allocations,full);
 await panel('receipts');await type('#receipts input','cote');
 assert.equal(await p.locator('#receipts .record:visible').count(),1);
 await press(pay(904));
 await panel('invoices');await type('#invoices input','ari');
 assert.equal(await p.locator('#invoices .record:visible').count(),2);
 await shot('ari-pair');await press(inv(2402));
 await type('#amount','0.01');await press('#allocate');
 const final=[...full,allocation(904,2402,1)];
 assert.deepEqual((await json()).allocations,final);
 await filter('invoices',3);await shot('partial');
 await filter('receipts',4);
 assert.equal(await p.locator('#receipts .record:visible').count(),0);
 await press('#receipts .empty button');
 await panel('receipts');await press(pay(906));
 await panel('invoices');await press('#invoices .clear');await filter('invoices',1);
 await press(inv(2405));await press('#max');await press('#allocate');
 const expected=[...final,allocation(906,2405,12500)];
 assert.deepEqual((await json()).allocations,expected);
 await shot('last-row');
 await filter('invoices',4);
 const result=await save('json','continued');
 const data=JSON.parse(fs.readFileSync(result));original(data);
 assert.deepEqual(data.allocations,expected);
 const csv=fs.readFileSync(await save('csv','continued'),'utf8');
 assert.deepEqual(csv.trim().split('\r\n').slice(1),expected.map(a=>[a.receiptId,a.invoiceId,a.amountCents].join(',')));
 console.log(w,'touch JSON import, undo, continue, edge tap, edit, 1 cent, status filters, last-row match and downloads passed');
 await p.context().close();return result;
}
run(async({page,sizes})=>{
 const path=await desktop(page,sizes[0]);
 const results=[];
 for(const size of sizes.slice(1))results.push(await phone(page,size,path));
 const {p,press,load,json,shot}=driver(await page(sizes[0]),1440);
 const data=JSON.parse(fs.readFileSync(results[1]));
 await load(results[1]);assert.deepEqual(await json(),data);
 await press('#undoBtn');
 assert.deepEqual((await json()).allocations,data.allocations.slice(0,-1));
 await press('#redoBtn');
 assert.deepEqual((await json()).allocations,data.allocations);
 await shot('roundtrip');
 await p.context().close();
 console.log('PASS independent import of last phone handoff, undo and redo')
});
