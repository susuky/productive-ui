require('./harness.cjs')(async({create,snap,fs,path,assert})=>{
 const src=JSON.parse(fs.readFileSync('input/ledger.json'));
 let p=await create();
 const loc=s=>p.locator(s);
 const field=async s=>loc(s).innerText();
 const key=k=>p.keyboard.press(k);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('tandem:')))));
 const history=async()=> (await state()).history.length;
 const goto=async(s,back=false)=>{
  for(let i=0;i<50;i++){
    if(await p.evaluate(selector=>document.activeElement.matches(selector),s))return;
    await key(back?'Shift+Tab':'Tab');
  }
  throw new Error('Tab did not reach '+s+' from '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,90)));
 };
 async function press(s,back=false){await goto(s,back);await key('Enter');}
 async function type(s,text,back=false){await goto(s,back);await key('Control+a');await key('Backspace');if(text)await p.keyboard.type(text);}
 async function search(side,text,back=false){await type('#'+side+'-search',text,back);}
 async function choose(side,group,index=0){
  await search(side,group);await key('ArrowDown');
  for(let i=0;i<index;i++)await key('ArrowDown');
  await key('Space');
 }
 async function status(side,v){
  const s='#'+side+'-filter';
  await goto(s);await key('Home');const ix=['all','remaining','Open','Partial','Full'].indexOf(v);assert(ix>=0);
  for(let i=0;i<ix;i++)await key('ArrowDown');
  assert.equal(await loc(s).inputValue(),v);
 }
 async function submit(amount){
  await type('#amount',amount);await key('Enter');
 }
 async function checkRejected(amount,pattern){
  const original=await state();
  await submit(amount);
  assert.match(await field('#alert'),pattern);
  assert.deepEqual(await state(),original);
 }
 async function savedFile(button,name){
  await goto(button);
  const pending=p.waitForEvent('download');await key('Enter');
  const f=await pending;const dst=path.resolve('output',name);await f.saveAs(dst);
  return fs.readFileSync(dst,'utf-8');
 }
 async function openFile(name){
  await goto('#open');await p.waitForTimeout(450);
  const chooser=p.waitForEvent('filechooser');await p.waitForTimeout(100);await key('Enter');await (await chooser).setFiles('output/'+name);
 }
 await snap(p,'desktop-start');
 assert.deepEqual(await state(),src);
 assert.equal(await field('#available'),'$1,398.75');assert.equal(await field('#owed'),'$1,348.75');
 console.log('PASS Initial workspace equals the supplied ledger, 6 receipts, 5 invoices. Totals match integer cents.');
 await press('#allocate');assert.match(await field('#alert'),/Choose/);assert.equal(await history(),0);
 await checkRejected('1.00',/Choose/);
 await choose('receipt','north');await checkRejected('1',/invoice/);
 await choose('invoice','2401');
 for(const amount of ['', '0','-1','0.00','1.','1.001','.', '1e3','1,00','+2','1 2','abc'])await checkRejected(amount,/Enter/);
 await checkRejected('450.01',/owed/);await checkRejected('500.01',/available/);
 await snap(p,'desktop-invalid');
 console.log('PASS 17 incomplete, malformed, zero, negative or excessive attempts rejected. All original records, balances, allocations and history unchanged.');
 await submit('449.99');
 assert.equal(await field('#available'),'$948.76');assert.equal(await field('#owed'),'$898.76');
 assert.equal(await field('#allocated'),'$449.99');
 assert.match(await field('[data-id="PAY-901"]'),/Partial/);
 assert.match(await field('[data-id="INV-2401"]'),/Partial/);
 await checkRejected('0.02',/owed/);
 await search('receipt','Ari');
 await search('invoice','Ari');
 assert.match(await field('#pick-receipt'),/PAY-901/);
 assert.match(await field('#pick-invoice'),/INV-2401/);
 assert.equal(await loc('#invoice-list .record').count(),2);
 assert.match(await field('[data-id="INV-2402"]'),/Print edition/);
 assert.match(await field('[data-id="INV-2403"]'),/Workshop/);
 await press('[data-id="INV-2402"]');
 await checkRejected('50.02',/available/);
 await press('#max');assert.equal(await loc('#amount').inputValue(),'50.01');await key('Enter');
 assert.equal(await field('#allocated'),'$500.00');
 await press('[data-id="PAY-902"]');await submit('124.99');
 assert.match(await field('[data-id="INV-2402"]'),/Full/);
 assert.match(await field('[data-id="PAY-902"]'),/Partial/);
 await search('receipt','');await search('invoice','');
 await status('receipt','Full');await status('invoice','Partial');
 assert.deepEqual(await loc('#receipt-list .record').evaluateAll(nodes=>nodes.map(n=>n.dataset.id)),['PAY-901']);
 assert.deepEqual(await loc('#invoice-list .record').evaluateAll(nodes=>nodes.map(n=>n.dataset.id)),['INV-2401']);
 await press('[data-id="PAY-901"]');await press('[data-id="INV-2401"]');await checkRejected('0.01',/fully/);
 console.log('PASS Split one receipt across 2 invoices and funded one invoice from 2 receipts. Hidden selections retained, 1-cent debt, partial/full filters and exhausted receipt tested.');
 await status('receipt','all');await status('invoice','all');
 await choose('receipt','cote');await choose('invoice','zoe');
 assert.match(await field('#pick-invoice'),/INV-2403/);
 await choose('invoice','facade');
 await submit('338.75');
 await choose('receipt','PAY-903');await choose('invoice','Ari',1);
 await submit('200');
 await choose('receipt','Cash');
 await type('#amount','60');
 await search('receipt','');await search('invoice','');
 assert.equal(await loc('#amount').inputValue(),'60');
 assert.equal(await field('#after-receipt'),'$0.00');assert.equal(await field('#after-invoice'),'$0.00');
 await goto('#amount');await p.waitForTimeout(3000);
 await snap(p,'desktop-balances');
 await key('Enter');assert.equal(await field('#allocated'),'$1,223.74');
 await status('receipt','Partial');await status('invoice','Open');
 await p.waitForTimeout(2900);await snap(p,'desktop-filtered');
 const expected=[
  ['PAY-901','INV-2401',44999],['PAY-901','INV-2402',5001],['PAY-902','INV-2402',12499],
  ['PAY-904','INV-2404',33875],['PAY-903','INV-2403',20000],['PAY-905','INV-2403',6000]
 ];
 const json=JSON.parse(await savedFile('#save','handoff.json'));
 const csv=await savedFile('#export','allocations.csv');
 assert.deepEqual(json,await state());
 assert.deepEqual({...json,history:[],allocations:[]},src);
 assert.equal(json.history.length,6);
 assert.deepEqual(json.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents]),expected);
 assert.equal(csv,['receiptId,invoiceId,amountCents',...expected.map(a=>a.join(',')),''].join('\r\n'));
 console.log('PASS Unicode and note search, both Ari Lee projects, amount retained while filtering. Verified JSON and CSV file contents for all 6 allocations under restrictive filters.');
 await p.reload();await p.waitForSelector('#undo:not(:disabled)');await press('#undo');
 assert.equal(await field('#allocated'),'$1,163.74');
 assert.match(await field('#pick-invoice'),/\$60.00/);
 const afterUndo=await state();
 await press('[data-remove="2"]');assert.equal(await field('#allocated'),'$1,038.75');
 await p.reload();await p.waitForSelector('#undo:not(:disabled)');await press('#undo');
 assert.deepEqual((await state()).allocations,afterUndo.allocations);
 console.log('PASS Reload and undo last match, remove an earlier allocation, reload and undo removal into original order.');
 await p.context().close();
 p=await create();
 p.on('filechooser',()=>{});
 assert.deepEqual(await state(),src);
 await openFile('handoff.json');await p.waitForSelector('#undo:not(:disabled)');
 assert.deepEqual(await state(),json);
 await press('#undo');assert.deepEqual(await state(),afterUndo);
 await submit('.01');assert.equal(await field('#allocated'),'$1,163.75');
 assert.equal((await state()).allocations.at(-1).amountCents,1);
 const continued=await state();
 await openFile('handoff.json');await p.waitForSelector('#replace[open]');await key('Escape');
 assert.deepEqual(await state(),continued);
 await openFile('handoff.json');await p.waitForSelector('#replace[open]');await press('#replace button[value="open"]');
 await p.waitForSelector('#replace',{state:'hidden'});await p.waitForFunction(()=>document.getElementById("allocated").textContent==="$1,223.74");assert.deepEqual(await state(),json);
 await snap(p,'desktop-reopened');
 await p.context().close();
 console.log('PASS Fresh browser context imported actual download. Undo last match, continue by a cent, cancel or confirm replacement of existing workspace.');
});
