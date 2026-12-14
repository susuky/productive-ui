require('./test.cjs')(async function edges({page,shot}){
 const assert=require('node:assert/strict')
 for(const [w,h] of [[1440,900],[320,480],[390,640]]){
   const p=await page(w,h)
   await shot(p,'start'+w)
   if(w>600){await p.context().close();continue}
   const inner=async s=>{
     const el=p.locator(s),box=await el.boundingBox()
     await el.tap({position:{x:box.width-4,y:box.height/2}})
   }
   await inner('#go')
   await inner('#switch')
   await p.fill('#search','12')
   await p.waitForTimeout(200)
   await shot(p,'number'+w)
   await inner('[data-next="C-017"]')
   await inner('.edit')
   await p.tap('label[for="noteText"]')
   assert.equal(await p.evaluate(()=>document.activeElement.id),'noteText')
   await p.fill('#noteText','Second knock, short.\nWait.')
   await p.waitForTimeout(150)
   await shot(p,'change'+w)
   await inner('#save')
   assert.equal(await p.textContent('.notes span'),'Second knock, short.\nWait.')
   await inner('#undo')
   assert.equal(await p.textContent('.notes span'),'Distinct from LX 12.')
   console.log('Tap edge and label / save / undo PASS',w)
   await p.context().close()
 }
})
