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
run(async create=>{
  const p=await create(1440,900);
  await shot(p,'start');
  for(const [r,i,cents] of [[901,2401,45000],[902,2402,17500],[903,2403,20000],[904,2404,33875],[905,2403,6000],[906,2405,12500]]) {
    await key(p,id('PAY-'+r));await key(p,id('INV-'+i));
    await key(p,'#max');await key(p,'#allocate');
    assert.equal((await saved(p)).allocations.at(-1).amountCents,cents);
    console.log('allocated',r,i,cents);
  }
  assert.equal(await p.locator('#stats').textContent(),'$1,348.75 allocated');
  assert.equal(await p.locator('#receipts .total b').textContent(),'$50.00');
  assert.equal(await p.locator('#invoices .total b').textContent(),'$0.00');
  assert.equal(await p.locator('#invoices [data-state=Full]').count(),5);
  await shot(p,'done');
  await tab(p,'#receipts select');await p.keyboard.press('End');await p.keyboard.press('ArrowUp');
  assert.deepEqual(await rows(p,'receipts'),['PAY-901']);
  await tab(p,'#invoices select');await p.keyboard.press('End');
  assert.equal((await rows(p,'invoices')).length,5);
  await tab(p,'#history'); await p.keyboard.press('Control+z');
  assert.equal((await saved(p)).allocations.length,5);
  assert.equal((await rows(p,'invoices')).length,4);
  await p.keyboard.press('Control+Shift+z');
  assert.equal((await saved(p)).allocations.length,6);
  await shot(p,'filters');
  log('all invoices funded, $50.00 available, partial and full filters update through keyboard shortcuts');
  const t=await create(320,480);
  for(const sel of [id('PAY-901'),id('INV-2401'),'#amount']) await t.locator(sel).tap();
  await t.keyboard.type('0.01');
  await shot(t,'cent-touch');
  await t.locator('#allocate').tap();
  assert.equal(await t.locator('#from strong').textContent(),'$499.99');
  assert.equal(await t.locator('#to strong').textContent(),'$449.99');
  await shot(t,'cent-saved');
  log('320px touch $0.01 allocation retained exact balances');
});
