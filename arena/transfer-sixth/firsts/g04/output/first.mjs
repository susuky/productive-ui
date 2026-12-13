import {sizes,run,audit} from './browser.mjs'
const prefix=process.argv[2]||'first'
await run(async pageAt=>{
for(const size of sizes){
  const p=await pageAt(size)
  const name=prefix+'-'+size[0]
  await p.screenshot({path:'output/'+name+'.png'})
  await audit(p,name,true)
  const record=p.locator('[data-entry="E50-S001"]').first()
  if(size[0]<500) await record.tap()
  else await record.click()
  await p.screenshot({path:'output/'+name+'-edit.png'})
  await audit(p,name+'-edit',true)
  await p.context().close()
}
},prefix)
