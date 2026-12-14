require('./browser.cjs')(async(page,dims)=>{
  for (const [w,h] of dims) {
    const p = await page(w,h);
    const shot = label=>p.screenshot({path:__dirname+'/'+label+'-'+w+'.png'});
    await shot('initial');
    const tap = s=>w<900?p.tap(s):p.click(s);
    await tap('[data-id="PAY-903"]');
    await shot('first');
    await tap('[data-id="INV-2403"]');
    await shot('selected');
    await tap('#max');
    await tap('#allocate');
    await shot('allocated');
    await p.context().close();
  }
}).catch(e=>{console.error(e);process.exitCode=1});
