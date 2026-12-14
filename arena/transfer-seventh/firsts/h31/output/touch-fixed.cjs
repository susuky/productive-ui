const assert = require('node:assert/strict');
require('./browser.cjs')(async(open,dims)=>{
  for(const [width,height] of dims.slice(1)) {
    const p = await open(width,height);
    try {
      const tap = sel=>p.locator(sel).tap();
      const shot = label=>p.screenshot({path:__dirname+'/'+label+'-'+width+'.png'});
      await tap('[data-id="PAY-901"]');
      await tap('[data-id="INV-2401"]');
      await tap('#max');
      await tap('#allocate');
      const sel = p.locator('#invoices select');
      await tap('#invoices .status');
      await shot('status-options');
      await tap('[data-value="full"]');
      assert.equal(await sel.inputValue(),'full');
      console.log(width,'selected Matched by touchscreen');
      await shot('status-result');
      if(await sel.inputValue()==='full') assert.equal(await p.locator('#invoices .row').count(),1);
    } finally {await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});
