import {run} from './harness.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import fs from 'node:fs/promises'
await run(async({p,shot,tap,width,open,point})=>{
 await open();await point(79,75)
 await tap('#palette #launch')
 for (const mode of ['browse','edit']) {
 if(mode==='edit'){await tap('#palette #new');await p.locator('#palette #name').fill('Deep water');await tap('#palette #add')}
 const report=await p.evaluate(auditInterface,{root:'.svg_editor'})
 const axe=await new AxeBuilder({page:p}).include('#palette').include('#history_panel').analyze()
 const data={report,axe:axe.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])])}
 await fs.writeFile('output/audit'+width+mode+'.json',JSON.stringify(data,null,2))
 console.log(mode,'axe',JSON.stringify(data.axe).slice(0,580),'interface',report.findings?.length)
 for (const [label,options] of [['2root',2],['2body',{factor:2,includeRoot:false}]]){
   await p.evaluate(enlargeText,options)
   await shot(mode+label)
   const dims=await p.locator('#palette #palette_popup').evaluate(e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])
   console.log(mode,label,dims)
   await p.evaluate(restoreText)
 }
 }
},[320,390,1280])
