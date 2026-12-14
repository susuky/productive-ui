const run=require('./browser.cjs'), assert=require('assert/strict'), fs=require('fs');
const original=require('../input/ledger.json');
const label=process.argv[2]||'flow';
const out=name=>'output/'+label+'-'+name;
const id=value=>'[data-id="'+value+'"]';
const saved=async p=>p.evaluate(()=>JSON.parse(localStorage.getItem(localStorage.key(0))));
const shot=async(p,name)=>p.screenshot({path:out(name+'.png')});
const log=(...a)=>console.log('PASS',...a);
async function tab(p,sel,reverse=false) {
  for(let i=0;i<42;i++){
    if(await p.locator(sel).evaluateAll(nodes=>nodes.includes(document.activeElement)))return;
    await p.keyboard.press(reverse?'Shift+Tab':'Tab');
  }
  throw Error('Keyboard could not reach '+sel);
}
async function key(p,sel,reverse=false) {await tab(p,sel,reverse);await p.keyboard.press('Enter')}
async function write(p,sel,value,reverse=false) {
  await tab(p,sel,reverse);
  await p.keyboard.press('Control+a');
  await p.keyboard.press('Backspace');
  if(value) await p.keyboard.type(value);
}
async function allocate(p,value){
  await write(p,'#amount',value);
  await p.keyboard.press('Enter');
}
async function download(p,kind,name,touch=false) {
  const sel=(touch?'#dialog ':'.files ')+'[data-file='+kind+']';
  if(!touch) await tab(p,sel);
  const [d]=await Promise.all([p.waitForEvent('download'),touch?p.locator(sel).tap():p.keyboard.press('Enter')]);
  const path=out(name+'.'+kind);
  await d.saveAs(path);
  return fs.readFileSync(path,'utf8');
}
async function open(p,file,touch=false){
  p.on("filechooser",()=>console.log("file selection opened"));
  const sel=(touch?'#dialog ':'.files ')+'[data-file=open]';
  if(!touch) await tab(p,sel);
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),touch?p.locator(sel).tap():p.keyboard.press('Enter')]);
  await chooser.setFiles(file);
}
const rows=async(p,s)=>p.locator('#'+s+' .row:visible').evaluateAll(nodes=>nodes.map(n=>n.dataset.id));
async function desk(p) {
  assert.deepEqual(await rows(p,'receipts'),original.receipts.map(r=>r.id));
  assert.deepEqual(await rows(p,'invoices'),original.invoices.map(r=>r.id));
  await allocate(p,'25');
  assert.match(await p.locator('#error').innerText(),/Choose a receipt and an invoice/);
  assert.equal(await saved(p),null);
  await key(p,id('PAY-902'));
  await allocate(p,'25');
  assert.match(await p.locator('#error').innerText(),/Choose an invoice/);
  assert.equal(await saved(p),null);
  await write(p,'#invoices input','ari');
  assert.deepEqual(await rows(p,'invoices'),['INV-2402','INV-2403']);
  await key(p,id('INV-2403'));
  await shot(p,'desktop-ari');
  log('Normal Tab, Enter, text entry, missing receipt/invoice and Ari project choice');
  for(const value of ['', '0','-0.01','0.001','1.','1e2','175.01','260.01']){
    await allocate(p,value);
    assert.ok(await p.locator('#error').isVisible(),value);
    assert.equal(await saved(p),null);
  }
  await shot(p,'rejected');
  await allocate(p,'100');
  assert.equal((await saved(p)).history.length,1);
  assert.equal(await p.locator('#from strong').textContent(),'$75.00');
  assert.equal(await p.locator('#to strong').textContent(),'$160.00');
  await allocate(p,'75.01');
  assert.equal((await saved(p)).history.length,1);
  await key(p,id('INV-2402'));
  await key(p,'#max');
  assert.equal(await p.locator('#amount').inputValue(),'75.00');
  await key(p,'#allocate');
  assert.equal((await saved(p)).history.length,2);
  log('Reject missing, zero, negative, fractions of cents, incomplete decimals, exponent, excess receipt value. Split 175.00 across two invoices.');
  await key(p,id('PAY-903'));
  await key(p,id('INV-2403'));
  const before=await saved(p);
  await allocate(p,'160.01');
  assert.deepEqual(await saved(p),before);
  assert.match(await p.locator('#error').textContent(),/INV-2403/);
  await allocate(p,'160.00');
  const full=await saved(p);
  assert.equal(full.allocations.length,3);
  assert.equal(await p.locator('#to strong').textContent(),'$0.00');
  assert.equal(await p.locator('#from strong').textContent(),'$40.00');
  await allocate(p,'.01');
  assert.deepEqual(await saved(p),full);
  await p.reload(); await p.waitForSelector('.row');
  await key(p,'#undo');
  assert.deepEqual((await saved(p)).allocations,before.allocations);
  await p.reload(); await p.waitForSelector('.row');
  await key(p,'#redo');
  assert.deepEqual(await saved(p),full);
  log('Two receipts for one invoice. Reject invoice overage by one cent and zero balance. Reload, Undo, reload, Redo.');
  await write(p,'#invoices input','print');
  await tab(p,'#receipts select');
  await p.keyboard.press('End');
  await p.keyboard.press('Enter');
  assert.deepEqual(await rows(p,'receipts'),['PAY-902']);
  assert.deepEqual(await rows(p,'invoices'),['INV-2402']);
  await shot(p,'filtered');
  const json=JSON.parse(await download(p,'json','transfer'));
  for(const k in original) if(!['allocations','history'].includes(k)) assert.deepEqual(json[k],original[k]);
  assert.deepEqual(json,full);
  const csv=await download(p,'csv','allocations');
  assert.equal(csv,'receiptId,invoiceId,amountCents\r\nPAY-902,INV-2403,10000\r\nPAY-902,INV-2402,7500\r\nPAY-903,INV-2403,16000\r\n');
  log('Filtered exports match every original data field, all three actions and all three CSV rows in integer cents.');
  await key(p,'#history'); await shot(p,'review');
  await key(p,'[data-remove="1"]');
  assert.equal((await saved(p)).allocations.length,2);
  await key(p,'#undo'); assert.deepEqual((await saved(p)).allocations,full.allocations);
  await open(p,{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{')});
  await p.waitForSelector('dialog[open]');
  assert.match(await p.locator('#dialogTitle').textContent(),/Could not open/);
  await p.keyboard.press('Escape');
  assert.deepEqual((await saved(p)).allocations,full.allocations);
  log('Remove an earlier allocation and undo. Invalid JSON leaves prior work intact.');
  return full;
}
async function recipient(p,full){
  assert.equal(await saved(p),null);
  await open(p,out('transfer.json'));
  await p.waitForFunction(()=>document.querySelector('#count').textContent==='3');
  assert.deepEqual(await saved(p),full);
  await key(p,'#undo');
  assert.deepEqual((await saved(p)).allocations,full.allocations.slice(0,-1));
  await allocate(p,'159.99');
  assert.equal((await saved(p)).allocations.at(-1).amountCents,15999);
  assert.equal(await p.locator('#to strong').innerText(),'$0.01');
  assert.equal(await p.locator('#redo').isVisible(),false);
  await p.reload();await p.waitForSelector('.row');
  assert.equal(await p.locator('#to strong').innerText(),'$0.01');
  await shot(p,'reopened');
  log('Fresh desktop context opens downloaded JSON, undoes, continues at 159.99 and retains a cent after reload.');
}
async function phone(p,w,full) {
  const tap=sel=>p.locator(sel).tap();
  const input=async val=>{await tap('#amount');await p.keyboard.type(val)};
  await tap('#files');await open(p,out('transfer.json'),true);
  await p.waitForFunction(()=>document.querySelector('#count').textContent==='3');
  assert.deepEqual(await saved(p),full);
  await tap('#undo');
  assert.equal((await saved(p)).allocations.length,2);
  await tap('#showInvoices');
  await tap('#invoices input'); await p.keyboard.type('ari');
  assert.deepEqual(await rows(p,'invoices'),['INV-2402','INV-2403']);
  await tap(id('INV-2402')+' .id');
  await input('100.01');await tap('#allocate');
  assert.match(await p.locator('#error').textContent(),/INV-2402/);
  await shot(p,w+'-invalid');
  assert.equal((await saved(p)).allocations.length,2);
  await tap('#max');await tap('#allocate');
  assert.equal((await saved(p)).allocations.at(-1).amountCents,10000);
  await tap('#showInvoices');
  assert.equal(await p.locator('#invoices input').inputValue(),'ari');
  await tap(id('INV-2403')+' .who b');
  await input('97.23');
  await tap('#showReceipts');
  await tap('#receipts input');await p.keyboard.type('no-match');
  assert.equal(await p.locator('#amount').inputValue(),'97.23');
  await tap('#allocate');
  const latest=await saved(p);
  assert.equal(latest.allocations.at(-1).amountCents,9723);
  await tap('#showReceipts');
  await tap('#receipts .empty button');
  await tap(id('PAY-906'));
  await tap('#showInvoices');
  await tap('#invoices input');await p.keyboard.press('Control+a');await p.keyboard.press('Backspace');
  const last=p.locator(id('INV-2405'));
  await last.scrollIntoViewIfNeeded();
  const box=await last.boundingBox();
  await p.touchscreen.tap(box.x+box.width-12,box.y+box.height/2);
  assert.match(await p.locator('#to').innerText(),/INV-2405/);
  await tap('#max');await tap('#allocate');
  assert.equal((await saved(p)).allocations.at(-1).amountCents,12500);
  await p.reload();await p.waitForSelector('.row');
  await tap('#undo');
  assert.deepEqual((await saved(p)).allocations,latest.allocations);
  await tap('#redo');
  await tap('#history');await shot(p,w+'-history');await tap('#close');
  await tap('#files');await shot(p,w+'-files');
  const json=JSON.parse(await download(p,'json',w+'-transfer',true));
  assert.deepEqual(json,await saved(p));
  const csv=await download(p,'csv',w+'-allocations',true);
  assert.equal(csv.trim().split('\n').length,6);
  await tap('#close');await tap('#to');await shot(p,w+'-details');await tap('#close');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
  log(w,'touch import, undo, filter, rejected amount, split matching with hidden selected row, edge tap on last invoice, reload, undo/redo, dialogs, JSON and CSV downloads.');
}
run(async create=>{
  const full=await desk(await create(1440,900));
  await recipient(await create(1440,900),full);
  for(const [w,h] of [[390,640],[320,480]]) await phone(await create(w,h),w,full);
  const p=await create(320,480);
  await p.addInitScript(()=>{const save=Storage.prototype.setItem; Storage.prototype.setItem=function(...args){Storage.prototype.setItem=save;throw Error('simulated write failure')}});
  await p.reload();await p.waitForSelector('.row');
  for(const sel of [id('PAY-904'),id('INV-2404'),'#max','#allocate']) await p.locator(sel).tap();
  assert.equal(await saved(p),null);
  assert.match(await p.locator('#error').textContent(),/Local save failed/);
  await shot(p,'retry');
  await p.locator('#allocate').tap();
  assert.equal((await saved(p)).allocations.at(-1).amountCents,33875);
  await p.locator('#from').tap();assert.match(await p.locator('.descriptor').textContent(),/Approved by Éva/);
  log('First storage write deliberately failed. Unchanged work, retry succeeds once for 338.75, multiline detail preserved.');
});
