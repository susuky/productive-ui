const run = require('./runner.cjs');
run(async page=>{
  for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const p=await page(w,h);
    await p.screenshot({path:'output/main-'+w+'.png'});
    console.log(w,await p.locator('#selection button, .marker:not([hidden])').evaluateAll(ns=>ns.map(n=>[n.innerText, ...['x','y','width','height'].map(k=>n.getBoundingClientRect()[k])])));
    const edit=p.locator('#edit-selected'); if (w===1440) await edit.click(); else await edit.tap();
    await p.screenshot({path:'output/dialog-'+w+'.png'});
    await p.context().close()
  }
})
