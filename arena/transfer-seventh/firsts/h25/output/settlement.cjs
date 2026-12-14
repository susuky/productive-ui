'use strict';
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium}=require('playwright');
const assert = require('node:assert/strict');
const input = path.resolve(__dirname,'../input');
const root = path.resolve(__dirname,'../site');
const out = path.join(__dirname,process.argv[2] || 'checks');
const sitePath='/accounts/march/pairbook/';
const server=http.createServer(async(req,res)=>{
 const file=req.url.slice(sitePath.length)||'index.html';
 const type={'index.html':'text/html','app.js':'text/javascript','style.css':'text/css','ledger.json':'application/json'}[file];
 if (!type || !req.url.startsWith(sitePath)) {res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});
 res.end(await fs.readFile(path.join(root,file)));
});
const logs=[],errors=[],external=[];
const log=(message,extra)=>{console.log(message,extra||'');logs.push({time:new Date().toISOString(),message,extra})};
let browser,url;
async function context(width,height){
 const phone=width<700;
 const b=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone,acceptDownloads:true});
 b.setDefaultTimeout(3800);
 await b.route('**/*',route=>{
   if(new URL(route.request().url()).origin===new URL(url).origin) return route.continue();
   external.push(route.request().url()); return route.abort();
 });
 b.on('page',p=>{
   p.on('filechooser',()=>log('System file picker opened'));
   p.on('pageerror',e=>errors.push(String(e)));
   p.on('console',c=>{if(c.type()==='error')errors.push(c.text())});
 });
 const p=await b.newPage(); await p.goto(url); await p.waitForSelector('#receipts .row');
 const view=await p.evaluate(()=>({width:innerWidth,height:innerHeight,scale:devicePixelRatio,touch:navigator.maxTouchPoints,language:navigator.language}));
 log('CSS viewport',view);
 assert.equal(view.width,width);assert.equal(view.height,height);
 return p;
}
async function shot(p,filename){
 await p.waitForTimeout(155);
 await p.screenshot({path:path.join(out,filename+'.png')});
 const issue=await p.evaluate(()=>{
 const overflow=document.documentElement.scrollWidth>innerWidth;
 const clipped=[...document.querySelectorAll('button,b,.record,.balance,.desc,.id,.entry,dialog,.seat')].filter(n=>n.offsetWidth&&n.scrollWidth>n.clientWidth+1).map(n=>n.outerHTML.slice(0,90));
 return {overflow,clipped};
 });
 assert.deepEqual(issue,{overflow:false,clipped:[]},filename+' '+JSON.stringify(issue));
}
const hit=(p,key)=>p.keyboard.press(key);
const type=(p,v)=>p.keyboard.type(v);
async function tab(p,sel,back=false){
 for(let i=0;i<48;i++){
   if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;
   await hit(p,back?'Shift+Tab':'Tab');
 }
 throw Error('Could not tab to '+sel+' from '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,100)));
}
async function activate(p,sel){await tab(p,sel);await hit(p,'Enter');}
async function write(p,sel,v){
 await tab(p,sel);
 await hit(p,'Control+a');await hit(p,'Backspace');await type(p,v);
}
const count=async(p,n)=>assert.equal(await p.locator('#allocationCount').textContent(),String(n));
async function match(p,pay,inv,v){
 await write(p,'#receipts input',pay);await hit(p,'Enter');
 await write(p,'#invoices input',inv);await hit(p,'Enter');
 await write(p,'#amount',v);await hit(p,'Enter');
}
async function download(p,sel,file){
 await activate(p,'#files');await tab(p,sel);
 const downloadPromise=p.waitForEvent('download');await hit(p,'Enter');
 const download=await downloadPromise; const name=path.join(out,file);
 await download.saveAs(name);return fs.readFile(name,'utf8');
}
async function importFile(p,file){
 await activate(p,'#files');await tab(p,'#open');
 const chooser=p.waitForEvent('filechooser');await hit(p,'Space');
 await (await chooser).setFiles(path.join(out,file));
}
async function desktop(){
 const p=await context(1440,900);
 await shot(p,'desktop');
 await activate(p,'#allocate');
 assert.match(await p.locator('#feedback').textContent(),/receipt and an invoice/);
 await count(p,0);
 await write(p,'#receipts input','PAY-901');await hit(p,'Enter');
 await write(p,'#amount','25');await hit(p,'Enter');
 await count(p,0);assert.match(await p.locator('#feedback').textContent(),/invoice/);
 await write(p,'#invoices input','ari');
 assert.equal(await p.locator('#invoices .row:visible').count(),2);
 await hit(p,'ArrowDown');await hit(p,'ArrowDown');await hit(p,'Space');
 assert.match(await p.locator('#selection').textContent(),/INV-2403/);
 for(const v of ['','0','-1','2.','2.999','1e2','260.01','500.01']){
    await write(p,'#amount',v);await hit(p,'Enter');await count(p,0);
    assert.equal(await p.locator('#feedback').isVisible(),true,v);
 }
 await shot(p,'desktop-limit');
 log('Keyboard rejected incomplete, empty, zero, negative, unfinished decimal, excess precision, exponent, invoice overrun, joint overrun. No allocations.');
 await write(p,'#amount','99.25');
 await shot(p,'desktop-preview');
 await hit(p,'Enter');await count(p,1);
 assert.equal(await p.locator('#receipts .row:visible .balance b').textContent(),'$400.75');
 assert.equal(await p.locator('#invoices .row[aria-pressed=true] .balance b').textContent(),'$160.75');
 await write(p,'#receipts input','Cote');await write(p,'#invoices input','catalog');
 assert.equal(await p.locator('#receipts .row:visible').count(),1);
 assert.match(await p.locator('#selection').textContent(),/PAY-901/);
 await write(p,'#amount','.75');await hit(p,'Enter');await count(p,2);
 log('Filtered both selections out and continued. Accent-insensitive search matched Côte. Repeated pair allocated 9925 + 75 cents.');
 await p.reload();await p.waitForSelector('#entries .entry');await count(p,2);
 await activate(p,'#undo');await count(p,1);
 assert.equal(await p.locator('#allocatedSum').textContent(),'$99.25');
 log('Reopened, restored two actions, undid last action via toolbar.');
 await match(p,'PAY-901','INV-2402','175.00');
 await count(p,2);
 await match(p,'PAY-905','INV-2403','60.01');await count(p,2);
 assert.match(await p.locator('#feedback').textContent(),/60\.00 available/);
 await activate(p,'#maximum');await hit(p,'Enter');await count(p,3);
 assert.equal(await p.locator('#allocatedSum').textContent(),'$334.25');
 log('One-to-many and many-to-one matching, both Ari Lee invoices, receipt limit, Use max.');
 await write(p,'#receipts input','');await write(p,'#invoices input','');
 await tab(p,'#receipts select');await hit(p,'p');
 await tab(p,'#invoices select');await hit(p,'f');
 assert.equal(await p.locator('#receipts .row:visible').count(),1);
 assert.equal(await p.locator('#invoices .row:visible').count(),1);
 await shot(p,'desktop-filtered');
 const workspace=JSON.parse(await download(p,'#download','handoff.json'));
 const {allocations,history,...raw}=workspace;
 assert.deepEqual({...raw,allocations:[],history:[]},JSON.parse(await fs.readFile(path.join(input,'ledger.json'),'utf8')));
 assert.equal(history.length,3);
 assert.deepEqual(allocations.map(a=>a.amountCents),[9925,17500,6000]);
 const csv=await download(p,'#csv','allocations.csv');
 assert.equal(csv,'receiptId,invoiceId,amountCents\r\nPAY-901,INV-2403,9925\r\nPAY-901,INV-2402,17500\r\nPAY-905,INV-2403,6000\r\n');
 log('Partial/full filters, exact original fields including accents, newlines, quoted notes, complete unfiltered JSON and integer-cent CSV via keyboard.');
 await p.context().close();

 const q=await context(1440,900);
 await count(q,0);
 await importFile(q,'handoff.json');await q.waitForSelector('#confirm');
 await shot(q,'desktop-open');
 await activate(q,'#confirm');await count(q,3);
 await activate(q,'#undo');await count(q,2);
 await write(q,'#amount','10.01');await hit(q,'Enter');await count(q,3);
 await q.reload();await q.waitForSelector('#entries .entry');
 await count(q,3);assert.equal(await q.locator('#allocatedSum').textContent(),'$284.26');
 await shot(q,'desktop-continued');
 log('Fresh context opened JSON, undid the last matching action, continued matching 1001 cents, and persisted.');
 await activate(q,'[data-entry="0"]');await shot(q,'desktop-allocation');
 await activate(q,'#removeAllocation');await count(q,2);
 await q.reload();await q.waitForSelector('#entries .entry');await activate(q,'#undo');await count(q,3);
 assert.equal(await q.locator('#allocatedSum').textContent(),'$284.26');
 log('Removed non-final allocation, reopened and restored it with Undo.');
 await fs.writeFile(path.join(out,'bad.json'),JSON.stringify({...workspace,allocations:[...allocations,{receiptId:'PAY-905',invoiceId:'INV-2403',amountCents:1}]}));
 await importFile(q,'bad.json');await q.waitForSelector('#fileError');await shot(q,'desktop-import-error');
 await hit(q,'Escape');await count(q,3);
 log('Invalid import retained the active workspace.');
 await q.context().close();
}

async function touch(width,height){
 const p=await context(width,height);
 const tap=sel=>p.locator(sel).tap();
 const snap=label=>shot(p,width+'-'+label);
 const input=async value=>{
   await tap('#amount');await hit(p,'Control+a');await hit(p,'Backspace');await type(p,value);
 };
 await snap('start');
 await tap('#receipts [aria-label*="PAY-903"]');
 await snap('pick-invoice');
 await tap('#invoices [aria-label*="INV-2403"]');
 await input('201');await tap('#allocate');
 await count(p,0);await snap('over');
 await input('200.00');await snap('preview');
 await tap('#allocate');await count(p,1);
 await snap('first');
 await tap('#receipts [aria-label*="PAY-905"]');
 await tap('#maximum');await tap('#allocate');await count(p,2);
 await tap('[data-view=allocations]');await snap('allocations');
 assert.equal(await p.locator('#allocatedSum').textContent(),'$260.00');
 await tap('[data-entry="1"]');await snap('details');await tap('#detail .dismiss');
 await p.reload();await p.waitForSelector('#undo:enabled');await tap('#undo');await count(p,1);
 await tap('#review');await input('10.50');await tap('#allocate');await count(p,2);
 await tap('[data-view=receipts]');await tap('#receipts [aria-label*="PAY-904"]');
 if(await p.locator('#sheet').isVisible()) await tap('[data-go=invoices].pick');
 await tap('#invoices [aria-label*="INV-2404"]');
 await input('338.75');await snap('long-text');
 await tap('#allocate');await count(p,3);
 await tap('[data-view=allocations]');assert.equal(await p.locator('#allocatedSum').textContent(),'$549.25');
 await tap('#files');await snap('files');
 const request=p.waitForEvent('download');await tap('#download');
 await (await request).saveAs(path.join(out,width+'-workspace.json'));
 log(width+'px touch picked records, rejected excess, allocated multiple receipts, inspected entries, restored after reload, undid and reallocated, matched long reference, downloaded JSON.');
 await p.context().close();
}
async function settle(){
 const p=await context(1440,900);
 const pairs=[
   ['PAY-901','INV-2401','450.00'],
   ['PAY-902','INV-2402','175.00'],
   ['PAY-903','INV-2403','200.00'],
   ['PAY-904','INV-2404','338.75'],
   ['PAY-905','INV-2403','60.00'],
   ['PAY-906','INV-2405','125.00']
 ];
 for (let i=0;i<pairs.length;i++){await match(p,...pairs[i]);await count(p,i+1);}
 await p.reload();await p.waitForSelector('#entries .entry');await count(p,6);
 assert.equal(await p.locator('#receipts .total strong').textContent(),'$50.00');
 assert.equal(await p.locator('#invoices .total strong').textContent(),'$0.00');
 assert.equal(await p.locator('#allocatedSum').textContent(),'$1,348.75');
 assert.equal(await p.locator('#invoices .row[data-status=full]').count(),5);
 await shot(p,'desktop-settled');
 await activate(p,'#invoices .row[data-index="2"]');
 const entries=p.locator('#detail .entry');assert.equal(await entries.count(),2);
 await shot(p,'desktop-paid');
 await activate(p,'#detail [data-entry="2"]');
 await activate(p,'#removeAllocation');
 await count(p,5);
 const removed=JSON.parse(await download(p,'#download','removed.json'));
 assert.equal(removed.history.at(-1).type,'remove');
 log('All six receipts and all five invoices. $1,348.75 allocated, $50.00 available and $0.00 owed. Inspected paid invoice with two receipts then removed the earlier match.');
 await p.context().close();
}
async function phoneImport(w,h){
 const p=await context(w,h);
 const tap=s=>p.locator(s).tap();
 const shotPhone=name=>shot(p,w+'-'+name);
 await tap('#files');
 const submitted=p.waitForEvent('filechooser');await tap('#open');
 await (await submitted).setFiles(path.join(out,'removed.json'));
 await p.waitForSelector('#confirm');await shotPhone('confirm-import');
 await tap('#confirm');await count(p,5);
 await tap('#undo');await count(p,6);
 await tap('[data-view=invoices]');await shotPhone('all-paid');
 await tap('#invoices input');await type(p,'missing-project');
 await shotPhone('empty-search');
 await tap('#invoices .empty button');assert.equal(await p.locator('#invoices .row:visible').count(),5);
 await tap('#invoices [aria-label*="INV-2403"]');
 await shotPhone('paid-detail');
 await tap('#detail [data-entry="2"]');
 await tap('#removeAllocation');await count(p,5);
 await tap('#review');await tap('#maximum');await tap('#allocate');
 await count(p,6);assert.equal(await p.locator('#invoices .total strong').textContent(),'$0.00');
 await tap('[data-view=allocations]');await shotPhone('activity');
 await tap('#files');
 const downloaded=p.waitForEvent('download');await tap('#csv');
 const file=path.join(out,w+'-settled.csv');await(await downloaded).saveAs(file);
 assert.equal((await fs.readFile(file,'utf8')).trim().split('\r\n').length,7);
 log(w+'px touch imported workspace after a removal, undid it, inspected paid records, cleared an empty search, removed then rematched, exported six allocations.');
 await p.context().close();
}
(async()=>{
 await fs.mkdir(out,{recursive:true});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 url='http://127.0.0.1:'+server.address().port+sitePath;
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']});
   for(const [id,work] of [['settle',settle],['390',()=>phoneImport(390,640)],['320',()=>phoneImport(320,480)]]){
     try {await work(); log(id+' completed');}
     catch(e) {
       log(id+' failed',e.stack); process.exitCode=1;
       const page=browser.contexts().at(-1)?.pages()[0];
       if(page) { await page.screenshot({path:path.join(out,id+'-failed.png')}); await page.context().close(); }
     }
   }
   log('Browser errors and outside requests',{errors,external});
   assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
 } finally {
   if(browser) await browser.close();
   server.close();
   await fs.writeFile(path.join(out,'results.json'),JSON.stringify(logs,null,2));
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
