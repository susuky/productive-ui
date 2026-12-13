import {start,shot,audit,large} from './helpers.mjs'
await start(async page=>{
 for(const [w,h] of [[1366,768],[390,844],[320,568],[1024,700],[1560,960]]){
  const p=await page(w,h,w<500)
  await shot(p,'initial'+w,true);
  await audit(p,'initial'+w,w!==1024&&w!==1560)
  if(w<500)await p.locator('a[href="#standards"]').tap()
  await p.locator('.include input').last().click()
  await shot(p,'excluded'+w,true)
  await audit(p,'excluded'+w,false);
  if(w===1366||w===320){await large(p,true,'large'+w);await large(p,false,'fixed'+w)}
  await p.context().close()
 }
})
