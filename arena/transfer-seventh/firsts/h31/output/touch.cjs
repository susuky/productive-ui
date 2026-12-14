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
      const b = await sel.boundingBox();
      await sel.tap();
      await p.waitForTimeout(230);
      await shot('choices');
      await p.touchscreen.tap(Math.floor(b.x+50),Math.ceil(b.y+b.height+84));
      await p.waitForTimeout(200);
      console.log(width,'native select by touchscreen',await sel.inputValue(), 'visible rows',await p.locator('#invoices .row').count());
      await shot('tapped-option');
      if(await sel.inputValue()==='full') assert.equal(await p.locator('#invoices .row').count(),1);
    } finally {await p.context().close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});
