const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const ledger = JSON.parse(fs.readFileSync('input/ledger.json'));
const folder = path.resolve('output', process.argv[2] || 'run');
fs.mkdirSync(folder, {recursive:true});
const logs = [];
const record = (name,data) => { logs.push({name, data}); console.log(name, data); };
const available = new Set(fs.readdirSync('site'));
const dir = '/accounts/studio/march/';
const server = http.createServer((req,res) => {
  const key = req.url === dir ? 'index.html' : req.url.slice(dir.length);
  if(!req.url.startsWith(dir) || !available.has(key)) { res.writeHead(404); return res.end(); }
  const mime = {html:'text/html',css:'text/css',js:'application/javascript',json:'application/json',ttf:'font/ttf'}[key.split('.').pop()];
  res.writeHead(200,{'Content-Type':mime||'text/plain'}); res.end(fs.readFileSync('site/'+key));
});
let browser, base;
const errors = [], outbound = [];
const waitForData = async p => { await p.locator('main').waitFor(); await p.evaluate(()=>document.fonts.ready); };
const nav = async (width, height) => {
  const mobile = width < 500;
  const ctx = await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
  await ctx.route('**/*', async route=>{
    const url = route.request().url();
    if (url.startsWith(base) || /^(data|blob):/.test(url)) return route.continue();
    outbound.push(url); return route.abort();
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{ if (m.type()==='error') errors.push(m.text()) });
  await p.goto(base+dir);
  await waitForData(p);
  const info = await p.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,locale:navigator.language}));
  record('CSS viewport',info);
  assert.equal(info.width,width); assert.equal(info.height,height); assert.equal(info.dpr,1);
  assert.equal(info.touch>0,mobile);
  return p;
};
const snapshot = async (p, label) => {
  const overflow = await p.evaluate(()=>{
    const els=[document.documentElement,...document.querySelectorAll('dialog[open], .record, .pick, .allocation')];
    return els.filter(el=>el.clientWidth>0 && el.scrollWidth>el.clientWidth+1).map(el=>[el.tagName,el.className,el.scrollWidth,el.clientWidth]);
  });
  await p.screenshot({path:path.join(folder,label+'.png'), animations:'disabled'});
  assert.deepEqual(overflow,[],'overflow in '+label+' '+JSON.stringify(overflow));
};
const reload = async p => {await p.reload(); await waitForData(p);};
const stored = p => p.evaluate(()=>JSON.parse(localStorage.getItem(localStorage.key(0))));
const txt = (p,s) => p.locator(s).textContent();
const row = id => '[data-id="'+id+'"]';
const total = async (p,n) => assert.equal(await txt(p,'#count'),'('+n+')');
async function tabTo(p, selector) {
  for (let i=0;i<45;i++) {
    if(await p.evaluate(s=>document.activeElement.matches(s),selector)) return;
    await p.keyboard.press('Tab');
  }
  throw Error('Tab could not reach '+selector);
}
async function enter(p,selector) {await tabTo(p,selector); await p.keyboard.press('Enter');}
async function type(p,sel,value) {
  await tabTo(p,sel);
  await p.keyboard.press('Control+a');
  await p.keyboard.press('Backspace');
  if(value) await p.keyboard.type(value);
}
const alloc = async (p,v) => {await type(p,'#amount',v); await p.keyboard.press('Enter');};
const rSearch = '[aria-label="Search receipts"]', iSearch = '[aria-label="Search invoices"]';
const rStatus = '[aria-label="receipt status"]', iStatus = '[aria-label="invoice status"]';
async function setState(p,sel,k) {
   await tabTo(p,sel);
   await p.keyboard.press('Home');
   for(let i=0;i<k;i++) await p.keyboard.press('ArrowDown');
}
async function download(p,selector,name,touch=false) {
  if(touch) await p.locator('#filesToggle').tap();
  const file = p.waitForEvent('download');
  if(touch) await p.locator(selector).tap(); else await enter(p,selector);
  const d=await file;
  await d.saveAs(path.join(folder,name));
  return fs.readFileSync(path.join(folder,name),'utf8');
}
async function openFile(p,name,touch=false) {
  if(touch) await p.locator('#filesToggle').tap();
  const event = p.waitForEvent('filechooser');
  if(touch) await p.locator('#open').tap(); else await enter(p,'#open');
  await (await event).setFiles(path.join(folder,name));
}
async function desktop(){
  const p = await nav(1440,900);
  const original = await stored(p);
  assert.deepEqual(ledger,original);
  await snapshot(p,'desktop');
  await enter(p,'.allocate');
  assert.match(await txt(p,'#error'),/Choose/);
  assert.deepEqual(await stored(p),original);
  await type(p,rSearch,'PAY-903'); await p.keyboard.press('Enter');
  await alloc(p,'20');
  assert.match(await txt(p,'#error'),/invoice/);
  assert.deepEqual(await stored(p),original);
  await type(p,iSearch,'Ari Lee');
  assert.equal(await p.locator('[aria-label="Invoices"] .record').count(),2);
  assert.match(await txt(p,row('INV-2402')),/Print edition/);
  assert.match(await txt(p,row('INV-2403')),/Workshop/);
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
  assert.match(await txt(p,'#pickInvoice'),/INV-2403/);
  for (const v of ['', '0', '-1', '1.', '4.001', '1e2', '200.01']) {
    await alloc(p,v); assert.ok((await txt(p,'#error')).length);
    assert.deepEqual(await stored(p),original);
  }
  await snapshot(p,'over-receipt');
  await enter(p,row('INV-2402'));
  await alloc(p,'175.01');
  assert.match(await txt(p,'#error'),/INV-2402/);
  assert.deepEqual(await stored(p),original);
  record('Desktop whole-action rejection','missing receipt and/or invoice, empty amount, zero, negative, trailing decimal, excess precision, exponent and both overdraw directions');
  await enter(p,row('INV-2403'));
  await type(p,'#amount','175.25');
  await type(p,rSearch,'excluded');
  assert.equal(await p.locator(row('PAY-903')).count(),0);
  assert.equal(await p.locator('#amount').inputValue(),'175.25');
  await snapshot(p,'filtered-draft');
  await enter(p,'.allocate');
  await total(p,1);
  const first = await stored(p);
  assert.deepEqual(first.allocations,[{receiptId:'PAY-903',invoiceId:'INV-2403',amountCents:17525}]);
  assert.match(await txt(p,'#pickReceipt'),/24.75/);
  assert.match(await txt(p,'#pickInvoice'),/84.75/);
  await reload(p); await total(p,1); await enter(p,'#undo'); await total(p,0);
  assert.match(await txt(p,'#pickReceipt'),/200.00/);
  record('Desktop persisted undo','Reloaded, undid $175.25 and restored both balances');
  await alloc(p,'175.25');
  await enter(p,row('INV-2402')); await enter(p,'#max'); await p.keyboard.press('Enter');
  await total(p,2);
  assert.match(await txt(p,row('PAY-903')),/Full/);
  assert.match(await txt(p,row('INV-2402')),/150.25/);
  const full = await stored(p);
  await alloc(p,'0.01');
  assert.deepEqual(await stored(p),full);
  await enter(p,row('PAY-905')); await enter(p,row('INV-2403')); await alloc(p,'60');
  await total(p,3);
  assert.match(await txt(p,row('INV-2403')),/24.75/);
  await enter(p,row('PAY-902')); await alloc(p,'24.75');
  await total(p,4);
  assert.match(await txt(p,row('INV-2403')),/Full/);
  await p.waitForTimeout(200); await snapshot(p,'mixed-status');
  const mixed = await stored(p);
  record('Many-to-many matching',mixed.allocations);
  await enter(p,'.allocation [data-index="1"]');
  await total(p,3);
  assert.match(await txt(p,row('PAY-903')),/24.75/);
  await reload(p); await enter(p,'#undo');
  assert.deepEqual((await stored(p)).allocations,mixed.allocations);
  await setState(p,rStatus,2); await setState(p,iStatus,3);
  assert.equal(await p.locator('[aria-label="Receipts"] .record').count(),1);
  assert.equal(await p.locator('[aria-label="Invoices"] .record').count(),1);
  assert.match(await txt(p,row('PAY-902')),/Partial/);
  assert.match(await txt(p,row('INV-2403')),/Full/);
  await snapshot(p,'filtered-export');
  const json = JSON.parse(await download(p,'#save','workspace.json'));
  const csv = await download(p,'#csv','allocations.csv');
  for (const [key,value] of Object.entries(ledger)) if(!['allocations','history'].includes(key))assert.deepEqual(json[key],value);
  assert.deepEqual(json,await stored(p));
  assert.deepEqual(json.allocations,mixed.allocations);
  assert.equal(csv, 'receiptId,invoiceId,amountCents\r\nPAY-903,INV-2403,17525\r\nPAY-903,INV-2402,2475\r\nPAY-905,INV-2403,6000\r\nPAY-902,INV-2403,2475\r\n');
  record('Partial/full filters, remove, reload, undo, JSON and CSV','Four current allocations exported with both lists narrowed to one, full original ledger preserved');
  fs.writeFileSync(path.join(folder,'bad.json'),JSON.stringify({...json,allocations:[]}));
  await openFile(p,'bad.json');
  await p.locator('#notice.bad').waitFor();
  assert.deepEqual(await stored(p),json);
  await openFile(p,'workspace.json'); await p.locator('#replace').waitFor();
  await p.keyboard.press('Escape'); assert.deepEqual(await stored(p),json);
  await p.context().close();
  const q = await nav(1440,900);
  await total(q,0);
  await openFile(q,'workspace.json');
  await q.locator('#entries .allocation').first().waitFor();
  assert.deepEqual(await stored(q),json);
  await enter(q,'#undo'); await total(q,3);
  assert.deepEqual((await stored(q)).allocations,json.allocations.slice(0,-1));
  await alloc(q,'0.01'); await total(q,4);
  assert.equal((await stored(q)).allocations.at(-1).amountCents,1);
  await type(q,rSearch,'cote'); await q.keyboard.press('Enter');
  await type(q,iSearch,'façade'); await q.keyboard.press('Enter');
  await enter(q,'#max'); await q.keyboard.press('Enter');
  assert.equal((await stored(q)).allocations.at(-1).amountCents,33875);
  await snapshot(q,'handoff-continued');
  record('Invalid import, cancellation and new browser context','Original saved data intact, imported all four rows, undid latest and continued with $0.01 and $338.75');
  await q.context().close();
}
(async()=>{
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    base='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    if(process.argv[2]==='full-ledger'){
      await fullLedger();
    } else {
      await desktop();
      await phone(390,640);
      await phone(320,480);
    }
    assert.deepEqual(errors,[]); assert.deepEqual(outbound,[]);
    record('Passed', {outbound,errors});
  } catch(error) {
    console.error(error);
    record('Failure',error.stack);
    process.exitCode=1;
    for(const context of browser?.contexts()||[])for(const page of context.pages())
      await page.screenshot({path:path.join(folder,'failure.png')}).catch(()=>{});
  } finally {
    await browser?.close(); server.close(); server.closeAllConnections();
    fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify({logs,outbound,errors},null,2));
  }
})();

async function swipe(p, width, height) {
  const session = await p.context().newCDPSession(p);
  const x=Math.floor(width*0.57);
  const start=height-40;
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start}]});
  for(let i=1;i<=12;i++){
    const y=Math.round(start-(start-125)*i/12);
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]});
    await p.waitForTimeout(18);
  }
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await session.detach(); await p.waitForTimeout(330);
}

async function phone(width,height){
  const p=await nav(width,height);
  const touch = async sel => p.locator(sel).tap();
  const input = async (sel,value) => {await touch(sel); await p.keyboard.insertText(value);};
  const shot = async label =>{await p.waitForTimeout(220); await snapshot(p,width+'-'+label);};
  await shot('initial');
  await touch('.allocate');
  assert.match(await txt(p,'#error'),/Choose/);
  await touch('#pickReceipt'); await p.locator('#picker[open]').waitFor(); await shot('receipts');
  await swipe(p,width,height);
  const scroll=await p.locator('#picker .results').evaluate(el=>el.scrollTop);
  assert.ok(scroll>0);
  await shot('swiped');
  await touch(row('PAY-905'));
  await touch('#pickInvoice');
  await input('#picker input','Ari');
  assert.equal(await p.locator('#picker .record').count(),2);
  await shot('invoices');
  await touch(row('INV-2403'));
  await input('#amount','60.01');
  await touch('.allocate');
  await total(p,0);
  assert.match(await txt(p,'#error'),/PAY-905/);
  await shot('overdraw');
  await touch('#max');
  assert.equal(await p.locator('#amount').inputValue(),'60.00');
  await shot('preview');
  await touch('.allocate'); await total(p,1);
  await reload(p);
  await total(p,1);
  await touch('#undo'); await total(p,0);
  await touch('#pickInvoice');
  await input('#picker input','Ari');
  await touch(row('INV-2403'));
  await input('#amount','5.75');
  await touch('.allocate');
  await total(p,1);
  await touch('#pickReceipt'); await input('#picker input','PAY-903');
  await touch(row('PAY-903'));
  await touch('#max'); await touch('.allocate'); await total(p,2);
  assert.match(await txt(p,'#pickInvoice'),/54.25/);
  await shot('allocation');
  await touch('#pickInvoice');
  assert.equal(await p.locator('#picker input').inputValue(),'Ari');
  await shot('partial');
  await touch('#picker .close');
  await touch('#filesToggle'); await shot('files'); await touch('#filesToggle');
  const json=JSON.parse(await download(p,'#save',width+'-mobile.json',true));
  assert.deepEqual(json,await stored(p));
  const csv=await download(p,'#csv',width+'-mobile.csv',true);
  assert.equal(csv,'receiptId,invoiceId,amountCents\r\nPAY-905,INV-2403,575\r\nPAY-903,INV-2403,20000\r\n');
  await openFile(p,'workspace.json',true);
  await p.locator('#replace').waitFor(); await shot('import');
  await touch('#replace button[value="open"]');
  await p.locator('#entries [data-index="3"]').waitFor();
  await total(p,4); await touch('#undo'); await total(p,3);
  assert.match(await txt(p,'#pickInvoice'),/24.75/);
  await touch('#max'); await touch('.allocate'); await total(p,4);
  await p.waitForTimeout(150);
  await shot('imported');
  await touch('.allocation [data-index="0"]');
  await total(p,3);
  await touch('#undo'); await total(p,4);
  assert.deepEqual((await stored(p)).allocations,JSON.parse(fs.readFileSync(path.join(folder,'workspace.json'))).allocations);
  record('Phone touch '+width,{receiptScroll:scroll,passed:'Swipe, choose, filtered search, overdraw rejection, Max, undo after reload, split invoice, two exports, replace from desktop JSON, undo and continue, remove and restore'});
  await p.context().close();
}

async function fullLedger(){
  const p=await nav(1440,900);
  const sequence=[
    ['PAY-901','INV-2401','1.23'],
    ['PAY-901','INV-2401','448.77'],
    ['PAY-902','INV-2402','175.00'],
    ['PAY-903','INV-2403','200'],
    ['PAY-905','INV-2403','60.00'],
    ['PAY-904','INV-2404','338.75'],
    ['PAY-906','INV-2405','125']
  ];
  for(const [receipt,invoice,usd] of sequence){
    await enter(p,row(receipt)); await enter(p,row(invoice)); await alloc(p,usd);
  }
  await total(p,sequence.length);
  const paid=await stored(p);
  assert.equal(paid.allocations.reduce((sum,a)=>sum+a.amountCents,0),134875);
  assert.equal(await p.locator('[aria-label="Invoices"] .state.full').count(),5);
  assert.equal(await p.locator('[aria-label="Receipts"] .state.full').count(),5);
  assert.equal(await p.locator('[aria-label="Receipts"] .state.partial').count(),1);
  assert.equal(await txt(p,'[aria-label="Receipts"] .balance strong'),'$50.00');
  assert.equal(await txt(p,'[aria-label="Invoices"] .balance strong'),'$0.00');
  await enter(p,row('PAY-901')); await alloc(p,'0.01');
  assert.deepEqual(await stored(p),paid);
  assert.match(await txt(p,'#error'),/paid/);
  await snapshot(p,'closed-invoices');
  await enter(p,'.allocation [data-index="0"]'); await reload(p); await enter(p,'#undo');
  assert.deepEqual((await stored(p)).allocations,paid.allocations);
  for(let n=sequence.length;n>0;n--){
    await enter(p,'#undo');
    assert.deepEqual((await stored(p)).allocations,paid.allocations.slice(0,n-1));
  }
  await reload(p);
  assert.equal(await p.locator('#undo').isDisabled(),true);
  assert.equal(await txt(p,'[aria-label="Receipts"] .balance strong'),'$1,398.75');
  assert.equal(await txt(p,'[aria-label="Invoices"] .balance strong'),'$1,348.75');
  record('All records paid and rolled back', {rows:sequence.length,receipts:6,invoices:5,totalCents:134875,surplusCents:5000,undo:'Removed earliest split, reloaded, undid removal then all seven allocations, restored original totals'});
  await p.context().close();
}
