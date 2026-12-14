const run=require('./browser.cjs');
run(async create=>{
  for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const p=await create(w,h), shot=state=>p.screenshot({path:'output/'+(process.argv[2]||'first')+'-'+w+'-'+state+'.png'});
    await shot('home');
    const pick=async id=>{
      const row=p.locator('[data-id="'+id+'"]');
      if(w<=390) await row.tap();
      else {await row.focus(); await p.keyboard.press('Enter')}
    };
    await pick('PAY-903');
    await pick('INV-2403');
    await p.locator('#max')[w<=390?'tap':'press'](...(w<=390?[]:['Enter']));
    await shot('paired');
    await p.locator('#allocate')[w<=390?'tap':'press'](...(w<=390?[]:['Enter']));
    await shot('done');
  }
});
