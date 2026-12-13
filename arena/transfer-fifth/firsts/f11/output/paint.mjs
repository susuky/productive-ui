import {run,snap} from './run.mjs'
const tag=process.argv[2]
await run(async start=>{
  await Promise.all([[1280,900],[390,844],[320,568],[844,480]].map(async ([w,h])=>{
    const p=await start(w,h)
    await snap(p,tag+w)
    await p.locator('.flagged .editReading').first().click()
    await snap(p,tag+w+'-edit')
    await p.keyboard.press('Escape')
    await p.click('#check')
    await snap(p,tag+w+'-check')
    await p.selectOption('#meter','G1')
    await snap(p,tag+w+'-studio')
  }))
})
