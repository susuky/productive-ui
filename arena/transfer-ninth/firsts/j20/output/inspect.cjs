require('./harness.cjs')(async ({page,dimensions})=>{
  for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const p=await page(w,h);
    const snap=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'output/'+name+'.png'})};
    await snap('screen-'+w);
    console.log(await p.evaluate(()=>Object.fromEntries(['#target','#source','#key','#position','#language','.paper','.actions','#rows','#editor','#approve'].map(k=>{
      const e=document.querySelector(k),b=e.getBoundingClientRect();
      return [k,[Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height),e.scrollWidth,e.scrollHeight]];
    }))));
    if(w===320){
      await p.locator('#queue').tap();await snap('queue-320');
      await p.locator('.item').nth(2).tap();
      await p.fill('#target','第 {total} 站，共 {guest} 站');
      await p.locator('#approve').tap();
      await snap('problem-320');
      console.log(await dimensions(p),await p.textContent('#problem'));
    }
    await p.context().close();
  }
});
