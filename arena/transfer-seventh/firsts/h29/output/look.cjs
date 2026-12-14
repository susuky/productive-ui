const {run,shot}=require('./harness.cjs')
run('layout',async({make,log})=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await make(w,h)
  await p.waitForSelector('article')
  await p.waitForTimeout(150)
  log(await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,els:['#deck','#move','#left','#right','#preview','#regions','article:last-child','#undo'].map(k=>{const {x,y,width,height}=document.querySelector(k).getBoundingClientRect();return [k,x,y,width,height]})})))
  await shot(p,'look-'+w)
  await p.context().close()
 }
})
