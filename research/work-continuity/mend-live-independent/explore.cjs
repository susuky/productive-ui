const {run,snapshot}=require('./driver.cjs')
run(async({context,page})=>{const p=await page(await context());console.log(await snapshot(p,'00-landing'))})
