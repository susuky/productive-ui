import {run} from './server.mjs'
import {auditInterface}from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
await run(async p=>{
const label=process.argv[2]||'first'
const reports=[]
for(const [width,height] of [[1366,768],[390,844],[320,568],[1024,720]]){
await p.setViewportSize({width,height});await p.waitForTimeout(100)
await p.screenshot({path:'output/'+label+width+'.png',fullPage:true})
const audit=await p.evaluate(auditInterface)
reports.push(audit)
console.log(width,audit.findings.length,JSON.stringify(audit.findings.slice(0,2)).slice(0,340))
}
let axe=await new AxeBuilder({page:p}).analyze()
console.log('axe',axe.violations.map(v=>[v.id,v.nodes[0].target,v.nodes.length]))
reports.push(axe.violations)
for(const options of [2,{factor:2,includeRoot:false}]){
 await p.evaluate(enlargeText,options);await p.waitForTimeout(100)
 reports.push(await p.evaluate(auditInterface))
 await p.screenshot({path:'output/'+label+(options===2?'root':'fixed')+'.png',fullPage:true})
 console.log('enlarged',await p.evaluate(()=>document.body.scrollWidth))
 await p.evaluate(restoreText)
}
await writeFile('output/'+label+'-ui.json',JSON.stringify(reports,null,2))
})
