require('./browse.cjs')(async page=>{
 const shot=async(name,width,height)=>{
   await page.setViewportSize({width,height})
   await page.waitForTimeout(150)
   await page.screenshot({path:'output/'+name+'.png'})
   console.log(name,await page.evaluate(()=>{
     const rect = s=>{const e=document.querySelector(s); if(!e)return null; const {top,left,width,height}=e.getBoundingClientRect();return [top,left,width,height,e.scrollWidth,e.scrollHeight].map(Math.round)}
     return [rect('#current'),rect('#editor'),rect('.activeField'),rect('div.jsoneditor-tree'),rect('.jsoneditor-search'),rect('body')]
   }))
 }
 await shot('desk',1366,820)
 await page.locator('#toggle').click()
 await page.locator('#note').fill('今早借出一本，回程時再核對庫存。')
 await page.locator('.jsoneditor-field').filter({hasText:/^copies$/}).last().click()
 await page.locator('#toggle').click()
 await page.locator('#note').fill('調兩本到東區。\n週三確認。')
 await shot('two',1230,760)
 for(const [width,height] of [[390,844],[320,568],[820,720]]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>reveal())
   await shot('phone'+width,width,height)
 }
})
