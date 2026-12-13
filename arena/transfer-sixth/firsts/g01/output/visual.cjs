require('./harness.cjs')(async open=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await open(w,h);
  await p.screenshot({path:'output/main'+w+'.png'});
  await p.locator('[data-id=E50-S002]')[w===1440?'click':'tap']();
  await p.waitForTimeout(180);
  await p.screenshot({path:'output/edit'+w+'.png'});
  console.log(await p.locator('dialog').evaluate(e=>[e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight]));
 }
});
