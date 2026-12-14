require('./lab.cjs')(async open=>{
 const {page,ctx,act,shot,dims,state}=await open(320)
 await act('#proof-pin');await act('#proof-compare')
 console.log(await page.evaluate(()=> {
 let d=document.getElementById('proof-divider')
 return [d.outerHTML,d.getBoundingClientRect().toJSON(),...['::before',''].map(p=>Object.fromEntries(['position','left','right','top','bottom','height','width','display','content','background','transform','z-index','opacity'].map(k=>[k,getComputedStyle(d,p)[k]]))),document.elementsFromPoint(160,200).map(x=>x.tagName+x.id), document.body.className]
 }))
 await page.waitForTimeout(300)
 await shot('blank-proof')
 await ctx.close()})
