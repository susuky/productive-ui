require('./launch.cjs')(async open=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const {page,context}=await open(w,h);
  const geo=await page.evaluate(()=>Object.fromEntries(['#paper','body','.properties','.rotation','#edit','.board','#viewport','#identity','#status','nav','summary','.zoom'].map(s=>{const e=document.querySelector(s);const {x,y,width,height}=e.getBoundingClientRect();return [s,[x,y,width,height,e.scrollWidth,e.scrollHeight]]})));
  console.log(w,JSON.stringify(geo));
  await page.screenshot({path:'output/look-'+w+'.png'});
  await page.locator('input[name=x]').fill('38');
  await page.locator('input[name=x]').blur();
  await page.screenshot({path:'output/flag-'+w+'.png'});
  await context.close();
 }
});
