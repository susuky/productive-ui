import {run,sizes,audit} from './browser.mjs'
import assert from 'node:assert/strict'
const pre=process.argv[2]||'phone'
await run(async at=>{
for(const size of sizes.slice(1)){
 const p=await at(size)
 const file=pre+size[0]
 const shot=async name=>p.screenshot({path:'output/'+file+'-'+name+'.png'})
 await p.evaluate(()=>window.scrollTo(0,365));await p.waitForTimeout(80)
 await shot('scroll')
 console.log('Pinned',await p.locator('.pinned .race').allInnerTexts(),await p.locator('.pinned .heat-top').first().boundingBox())
 await audit(p,file+'-scroll',true)
 await p.locator('#roster').tap();await shot('entries');await audit(p,file+'-entries',true)
 await p.keyboard.press('Escape')
 await p.locator('#files').tap();await shot('files');await audit(p,file+'-files',true)
 await p.keyboard.press('Escape')
 await p.locator('[data-entry="E50-S002"]').first().tap()
 await p.locator('[data-act="scratch"]').tap()
 await shot('scratch');await audit(p,file+'-scratch',true)
 await p.locator('[data-entry="E50-S007"]').first().tap()
 await p.locator('[data-act="moveEntry"]').tap()
 await p.locator('.lane[data-entry="E50-S001"]').tap();await audit(p,file+'-swap',true)
 await p.locator('[data-act="confirmMove"]').tap()
 await shot('updated')
 await p.context().close()
}
},pre)
