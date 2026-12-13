import {run,snap} from './base.mjs'
await run(async make=>{await Promise.all([[1240,800],[320,480]].map(async([w,h])=>{let p=await make(w,h); await snap(p,'base'+w)
if(w===320)console.log((await p.locator('body').ariaSnapshot()).substring(0,1500))}))})
