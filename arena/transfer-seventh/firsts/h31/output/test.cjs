const assert = require('node:assert/strict');
const fs = require('node:fs');
const original = JSON.parse(fs.readFileSync(__dirname+'/../input/ledger.json'));
const verifyData = obj=>{
  for (const key in original) if (!['history','allocations'].includes(key)) assert.deepEqual(obj[key],original[key]);
};
const csv = rows=>'receiptId,invoiceId,amountCents\r\n'+rows.map(a=>a.receiptId+','+a.invoiceId+','+a.amountCents+'\r\n').join('');
const match = (receiptId,invoiceId,amountCents)=>({receiptId,invoiceId,amountCents});
const expected = [match('PAY-903','INV-2403',12525),match('PAY-903','INV-2402',7475),match('PAY-902','INV-2403',13475)];
require('./browser.cjs')(async(newPage,dims)=>{
  const failures=[];
  for(const [w,h] of dims) {
    if (process.argv.length>2 && Number(process.argv[2])!==w) continue;
    let p = await newPage(w,h);
    const mobile=w<900;
    let taps=0,tabs=0;
    const loc = s=>p.locator(s);
    const press = k=>p.keyboard.press(k);
    const shot = label=>p.screenshot({path:__dirname+'/'+label+'-'+w+'.png'});
    async function focus(sel){
      assert(await loc(sel).isVisible(),'Visible '+sel);
      if(mobile) {await loc(sel).tap();taps++;return}
      for(let i=0;i<48;i++){
        if(await loc(sel).evaluate(el=>el===document.activeElement)) return;
        await press('Tab'); tabs++;
      }
      throw Error('Unreachable by Tab '+sel);
    }
    async function act(sel) {
      await focus(sel);
      if(!mobile) await press('Enter');
    }
    async function type(sel,value) {
      await focus(sel);
      await press('Control+a');
      await press('Backspace');
      if (value) await p.keyboard.insertText(value);
      assert.equal(await loc(sel).inputValue(),value);
    }
    async function tab(list) {
      if(mobile && !await loc('#'+list).isVisible()) await act('[data-view="'+list+'"]');
    }
    async function search(list,value) {
      await tab(list);
      await type('#'+list+' input',value);
    }
    async function choose(id) {
      const list=id.startsWith('PAY')?'receipts':'invoices';
      await search(list,id);
      await act('[data-id="'+id+'"]');
    }
    const count=async number=>assert.equal(await loc('#countMatches').textContent(),String(number));
    async function balances(r,i) {
      assert.equal(await loc('#pickReceipt .chosen b').textContent(),r);
      assert.equal(await loc('#pickInvoice .chosen b').textContent(),i);
    }
    async function attempt(val,n,valid) {
      await type('#amount',val);
      await act('#allocate');
      await count(n);
      assert.equal(await loc('#feedback').isVisible(),true);
      assert.equal(await loc('#feedback.error').count(),valid?0:1,'Feedback '+val);
    }
    async function files(){if(mobile)await act('#files')}
    async function download(el,label) {
      await files();
      const event=p.waitForEvent('download');
      await act(el);
      const d = await event;
      const file = __dirname+'/'+w+'-'+label+'-'+d.suggestedFilename();
      await d.saveAs(file);
      return file;
    }
    async function upload(file) {
      await files();
      const event=p.waitForEvent('filechooser');
      await act('#import');
      await (await event).setFiles(file);
    }
    async function status(list,value) {
      await tab(list);
      const sel = '#'+list+' select';
      if(mobile) {
        await act('#'+list+' .status');
        await act('[data-value="'+value+'"]');
      } else {
        await focus(sel);
        await press('Home');
        for(let i=0;i<['all','open','partial','full'].indexOf(value);i++) await press('ArrowDown');
        await press('Enter');
      }
      assert.equal(await loc(sel).inputValue(),value);
    }
    try {
      console.log(w,mobile?'touchscreen taps + keyboard text, status buttons and file chooser':'Tab + Enter keyboard only, file chooser');
      assert.equal(await loc('#receipts .row').count(),6);
      assert.equal(await loc('#invoices .row').count(),5);
      if(!mobile) await attempt('50',0,false);
      await search('receipts','cote');
      assert.equal(await loc('#receipts .row').count(),1);
      await search('receipts','Ari Lee');
      await act('[data-id="PAY-903"]');
      await search('invoices','Ari');
      assert.equal(await loc('#invoices .row').count(),2);
      assert.match(await loc('[data-id="INV-2402"]').innerText(),/Print edition/);
      assert.match(await loc('[data-id="INV-2403"]').innerText(),/Workshop/);
      await act('[data-id="INV-2403"]');
      await balances('$200.00','$260.00');
      await shot('ari');
      for(const val of ['','0','-1','123.','1.005','1e2','200.01']) await attempt(val,0,false);
      await balances('$200.00','$260.00');
      await shot('rejected');
      console.log(w,'Ari IDs/projects, accent search and invalid input passed');
      await type('#amount','125.25');
      await search('receipts','atlas');
      await search('invoices','north');
      assert.equal(await loc('#amount').inputValue(),'125.25');
      await act('#allocate');
      await count(1);
      await balances('$74.75','$134.75');
      await shot('filtered');
      await choose('INV-2402');
      await act('#max');
      assert.equal(await loc('#amount').inputValue(),'74.75');
      await act('#allocate');
      await count(2);
      await balances('$0.00','$100.25');
      await choose('PAY-902');
      await choose('INV-2403');
      await attempt('134.76',2,false);
      await attempt('134.75',3,true);
      await balances('$40.25','$0.00');
      console.log(w,'draft retained through both filters, split/cross allocations, receipt & invoice caps passed');
      await search('receipts','');
      await search('invoices','');
      await status('invoices','partial');
      assert.equal(await loc('#invoices .row').count(),1);
      assert.equal(await loc('#invoices .row').getAttribute('data-id'),'INV-2402');
      await status('receipts','full');
      assert.equal(await loc('#receipts .row').count(),1);
      assert.equal(await loc('#receipts .row').getAttribute('data-id'),'PAY-903');
      await shot('statuses');
      const json = await download('#save','handoff');
      const workspace = JSON.parse(fs.readFileSync(json));
      verifyData(workspace);
      assert.deepEqual(workspace.allocations,expected);
      assert.deepEqual(workspace.history.map(a=>a.type),['allocate','allocate','allocate']);
      const exported = fs.readFileSync(await download('#export','handoff'),'utf8');
      assert.equal(exported,csv(expected));
      await p.reload();
      await p.waitForSelector('#receipts .row');
      await count(3);
      await act('#undoLast');
      await count(2);
      await balances('$175.00','$134.75');
      await shot('undo');
      console.log(w,'status filters, JSON original data and history, unfiltered CSV, reopen & undo passed');
      await p.context().close();
      p = await newPage(w,h);
      await count(0);
      await upload(json);
      await p.waitForFunction(()=>document.querySelector('#countMatches').textContent==='3');
      await act('#undoLast');
      await count(2);
      await balances('$175.00','$134.75');
      await choose('INV-2402');
      await attempt('25.19',3,true);
      await balances('$149.81','$75.06');
      await tab('activity');
      await act('#historyButton');
      assert.equal(await loc('.history-line').count(),5);
      await shot('history');
      if (mobile)await act('#close');else await press('Escape');
      const continued=JSON.parse(fs.readFileSync(await download('#save','continued')));
      verifyData(continued);
      assert.deepEqual(continued.history.map(x=>x.type),['allocate','allocate','allocate','undo','allocate']);
      assert.deepEqual(continued.allocations,[...expected.slice(0,2),match('PAY-902','INV-2402',2519)]);
      assert.equal(fs.readFileSync(await download('#export','continued'),'utf8'),csv(continued.allocations));
      console.log(w,'fresh context opened exported file, undid latest, continued, history & revised exports passed');
      const invalid = JSON.parse(JSON.stringify(continued));
      invalid.allocations.push(match('PAY-901','INV-2401',0));
      await upload({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
      await p.waitForSelector('#alert');
      await count(3);
      await p.reload();
      await p.waitForSelector('#receipts .row');
      await count(3);
      console.log(w,'invalid imported allocation rejected atomically. PASS', {taps,tabs});
    } catch(e) {
      console.error('FAIL',w,e);
      failures.push(w);
      if(!p.isClosed())await shot('failure-'+Date.now());
    } finally { if(!p.isClosed()) await p.context().close() }
  }
  assert.deepEqual(failures,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
