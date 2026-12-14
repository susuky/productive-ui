require('./check.cjs')(async ({open,assert})=>{
 for (const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await open(w,h);
  await p.waitForSelector('#target');
  const measure=async()=>console.log(await p.evaluate(()=>['.mast','#review','#target','#content','#tokens','#approve'].map(s=>{const v=document.querySelector(s);let {x,y,width,height}=v.getBoundingClientRect();return [s,x,y,width,height,v.scrollWidth-v.clientWidth,v.scrollHeight-v.clientHeight]})));
  await measure();
  await p.screenshot({path:'output/final'+w+'.png'});
  if(w<500){
    await p.tap('#browse');
    await p.screenshot({path:'output/listFixed'+w+'.png'});
    await p.locator('#rows button').nth(2).tap();
    await p.fill('#target','{total}');
    await p.tap('#approve');
    await measure();
    await p.screenshot({path:'output/invalidFixed'+w+'.png'});
  }
  await p.close();
 }
});
