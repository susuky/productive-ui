import {start,shot,audit} from './helpers.mjs'
await start(async page=>{
 const p=await page()
 for(const [width,height] of [[1280,720],[1366,768],[1440,900],[1024,700],[1000,630],[768,1024],[390,844],[320,568]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(100)
  const stats=await p.evaluate(()=>Object.fromEntries(['#curve','#detail button','#standards','main'].map(s=>[s,Math.round(document.querySelector(s).getBoundingClientRect().bottom)])))
  console.log(width,height,stats)
  await shot(p,'viewport'+width)
  if(width===1280||width===320)await audit(p,'viewport'+width)
 }
})
