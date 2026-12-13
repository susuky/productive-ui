const work=require('./env.cjs')
work(async open=>{
 for(const width of [1240,320]){
   const page=await open(width,width==320?540:840)
   await page.snap('before'+width)
   const edit=page.getByRole('button',{name:'Edit 2026-05-07 07:30'})
   if(width==320) await edit.tap()
   else await edit.press('Enter')
   await page.snap('edit-before'+width)
   await page.fill('#total','8487.42')
   await page.click('#entry .primary')
   console.log(await page.locator('#entries tr').nth(1).innerText())
   await page.click('#undo')
   await page.selectOption('#meter','G1')
   console.log(await page.locator('#entries tr').first().innerText())
 }
})
