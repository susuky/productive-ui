const assert = require('node:assert/strict');
const fs = require('node:fs');
const expected = [
  ['PAY-901','INV-2401',45000],
  ['PAY-902','INV-2402',17500],
  ['PAY-903','INV-2403',20000],
  ['PAY-905','INV-2403',6000],
  ['PAY-904','INV-2404',33875],
  ['PAY-906','INV-2405',12500]
];
require('./browser.cjs')(async(open,dims)=>{
  const failed = [];
  for (const [width,height] of dims) {
    const p = await open(width,height);
    const phone = width<900;
    const press = key=>p.keyboard.press(key);
    const shot = name=>p.screenshot({path:__dirname+'/'+name+'-'+width+'.png'});
    const text = selector=>p.locator(selector).textContent();
    const tap = s=>p.locator(s).tap();
    const active = s=>p.locator(s).evaluate(node=>document.activeElement===node);
    let tabs=0,enters=0;
    async function reach(s) {
      for(let i=0;i<40;i++) {
        if(await active(s)) return;
        await press('Tab'); tabs++;
      }
      throw Error('Could not reach '+s);
    }
    async function choose(id) {
      const list = id.startsWith('PAY')?'receipts':'invoices';
      if (phone) {
        if(!await p.isVisible('#'+list)) await tap('[data-view="'+list+'"]');
        await tap('[data-id="'+id+'"]');
      } else {
        const field='#'+list+' input';
        await reach(field);
        await press('Control+a');
        await p.keyboard.type(id);
        await press('Enter'); enters++;
      }
    }
    async function activate(s) {
      if(phone) await tap(s);
      else {await reach(s);await press('Enter');enters++}
    }
    try {
      if (phone) {
        const cdp = await p.context().newCDPSession(p);
        const rows = p.locator('#receipts .rows');
        const r = await rows.boundingBox();
        const start = Math.round(r.y+r.height-18);
        const pos = n=>({x:102,y:start-Math.round((r.height-30)*n/9)});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos(0)]});
        for(let i=1;i<=9;i++) {
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pos(i)]});
          await p.waitForTimeout(20);
        }
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await p.waitForTimeout(260);
        const scrolled = await rows.evaluate(el=>el.scrollTop);
        assert(scrolled>0);
        console.log(width,'touch scroll',scrolled);
        await shot('swiped');
      }
      for (const [index,[r,i,c]] of expected.entries()) {
        if (index!==3) {
          await choose(r);
          await choose(i);
        } else {
          await choose(r);
          assert.equal(await text('#pickInvoice .chosen b'),'$60.00');
        }
        assert.equal(await text('#max'),'Use max $'+(c/100).toFixed(2));
        if(phone) {
          await tap('#max');
          await tap('#allocate');
        } else {
          assert(await active('#amount'));
          await p.keyboard.type((c/100).toFixed(2));
          await press('Enter'); enters++;
        }
        assert.equal(await text('#countMatches'),String(index+1));
        if(index<5) await activate('#nextMatch');
      }
      assert.equal(await text('#receipts .total strong'),'$50.00');
      assert.equal(await text('#invoices .total strong'),'$0.00');
      if (phone) await tap('[data-view="activity"]');
      else {
        await p.reload();
        await p.waitForSelector('#receipts .row');
      }
      assert.equal(await p.locator('.match-line').count(),6);
      assert.equal(await p.locator('#invoices .full').count(),5);
      assert.equal(await p.locator('#receipts .full').count(),5);
      assert.equal(await p.locator('#receipts .partial').count(),1);
      await shot('reconciled');
      if (phone) await tap('#files');
      const event = p.waitForEvent('download');
      await activate('#export');
      const csvFile = __dirname+'/reconciled-'+width+'.csv';
      await (await event).saveAs(csvFile);
      const actual = fs.readFileSync(csvFile,'utf8').trim().split('\r\n').slice(1);
      assert.deepEqual(actual,expected.map(e=>e.join(',')));
      console.log(width,'all 6 receipts matched to 5 invoices, 134875 cents allocated, 5000 cents left, CSV passed.',{tabs,enters});
    } catch(e) {
      failed.push(width);
      console.error('FAIL',width,e);
      await shot('reconcile-failure-'+Date.now());
    } finally { await p.context().close() }
  }
  assert.deepEqual(failed,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
