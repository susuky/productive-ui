const run=require('./browser.cjs');
run(async({fresh})=>{
  for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const p=await fresh(w,h);
    const shot=async name=>{await p.waitForTimeout(210); await p.screenshot({path:'output/final-'+name+w+'.png'})};
    const press=async selector=>w<1000?p.tap(selector):p.click(selector);
    await shot('initial');
    await press('[data-id="PAY-903"]');
    await shot('receiptonly');
    await press('[data-id="INV-2403"]');
    await press('#useMax');
    await shot('review');
    await press('#submit');
    await shot('partial');
    await p.context().close();
  }
}).catch(e=>{console.error(e);process.exitCode=1});