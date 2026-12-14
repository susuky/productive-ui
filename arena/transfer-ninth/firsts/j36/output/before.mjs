import {run} from './harness.mjs'
await run(async({page,shot,width})=>{
 if(width!==390)await shot('original')
 if(width===320||width===1440)console.log(await page.locator('body').ariaSnapshot())
})
