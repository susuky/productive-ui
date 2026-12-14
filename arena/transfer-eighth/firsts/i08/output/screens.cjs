const fs=require('fs');
require('./server.cjs')(async open=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await open(w,h); const mobile=w!==1440;
  const tap=sel=>mobile?p.tap(sel):p.click(sel);
  const snap=async s=>{
   const out=await p.evaluate(()=>[document.documentElement.scrollWidth,...[...document.querySelectorAll('dialog[open] *, main *')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.id||el.className||el.tagName,el.clientWidth,el.scrollWidth])]); console.log(s,JSON.stringify(out));
   await p.waitForTimeout(180);await p.screenshot({path:'output/'+s+'-'+w+'.jpg',quality:84});
  }
  if(w!==390)await snap('loans');
  await tap('#newLoan');
  await tap('[data-id="M-001"]');
  await tap('[data-id="T-002"]');await tap('[data-id="T-003"]');
  if(w!==320)await snap('tools');
  if(mobile){await tap('#showBasket');await snap('review')}
  await p.context().close()
 }
});
