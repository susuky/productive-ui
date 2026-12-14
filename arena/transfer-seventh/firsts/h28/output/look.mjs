import {run} from './browser.mjs'
await run(async launch=>{
 for (const [w,h] of [[1440,900],[320,480],[390,640]]) {
  const page=await launch(w,h)
  const shot=async label=>page.screenshot({path:'output/'+w+'-'+label+'.png'})
  await shot('start')
  const press=async sel=>w===1440?page.locator(sel).click():page.locator(sel).tap()
  await press('[data-id="PAY-903"]')
  await shot('choose')
  await press('[data-id="INV-2403"]')
  await page.locator('#amount').fill('120.24')
  await shot('pair')
  await press('#submit')
  await shot('commit')
  console.log('errors',page.errors)
  await page.context().close()
 }
})
