const {run,shot}=require('./harness.cjs')
run(async({page})=>{
 for(const id of ['a','b']){
 const p=await page(320,568,'output/layout-test.html#'+id)
 await p.waitForSelector('.grid>div:last-child')
 await shot(p,'frame-'+id)
 }
})
