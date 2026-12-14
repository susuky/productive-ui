require('./test.cjs')(async function first({page,shot}){
 for(const [w,h] of [[1440,900],[320,480],[390,640]]){
   const p=await page(w,h)
   await shot(p,'open'+w)
   if(w<700)await p.tap('#switch')
   await p.fill('#search','12')
   await shot(p,'match'+w)
   if(w<700)await p.tap('[data-next="C-016"]')
   else await p.click('[data-next="C-016"]')
   await shot(p,'active'+w)
   await p.click('.edit')
   await shot(p,'edit'+w)
   await p.context().close()
 }
})
