import {lab} from './lab.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import fs from 'node:fs/promises'
const run=process.argv[2]||'audit'
await lab(async(root,make)=>{
await Promise.all([[1440,900],[390,640],[320,480]].map(async ([w,h])=>{
 const {p,c,go,snap,metrics}=await make(w,h)
 await p.goto(root+'site/#fixtures/workshop.sqlite')
 await p.waitForSelector('#result td')
 await p.waitForTimeout(180)
 const logs=[]
 async function audit(state){
  const actual=await metrics()
  const rendered=await p.evaluate(auditInterface)
  const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(a=>[a.id,a.nodes.map(s=>s.target)])
  console.log(w,state,actual,JSON.stringify(rendered).slice(0,510), JSON.stringify(axe).slice(0,510))
  logs.push({state,actual,rendered,axe})
 }
 await audit('loaded')
 await go('#save-query')
 await p.locator('#query-name').fill("Capacity per workshop")
 await p.locator('#query-note').fill("Compare all time slots\nInclude newly booked seats")
 await audit('form')
 await go('#submit-query');await go('#query-menu');await audit('menu');await go('#actions .close')
 await go('#files');await audit('files');await go('#workspace-menu .close')
 if(w<500){await go('#switch-query');await audit('picker');await go('#library .close')}
 for(const [k,options] of [['double',2],['fixed',{factor:2,includeRoot:false}]]){
   await p.evaluate(enlargeText,options)
   await p.waitForTimeout(130)
   const rendered=await p.evaluate(auditInterface)
   const actual=await metrics()
   logs.push({state:k,actual,rendered})
   console.log(w,k,actual,JSON.stringify(rendered).slice(0,500))
   if(w===320)await snap(run+'-320-'+k)
   await p.evaluate(restoreText)
 }
 await fs.writeFile('output/'+run+'-'+w+'.json',JSON.stringify(logs,null,2))
 await c.close()
}))
})
