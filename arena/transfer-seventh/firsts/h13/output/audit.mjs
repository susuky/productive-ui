import {run,select,activate,shot,type} from './base.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import fs from 'node:fs'
const runId=process.argv[2]
const save=(tag,obj)=>fs.writeFileSync('output/'+runId+'-'+tag+'.json',JSON.stringify(obj,null,1))
await run(async fresh=>{
 for(const width of [1440,390,320]){
 const p=await fresh(width)
 await select(p,'PAY-903','INV-2403')
 await type(p,'#amount','123.45')
 await activate(p,'#submit')
 await p.waitForTimeout(200)
 const opts={root:'body',targetPx:24,minTextPx:12}
 const audit=await p.evaluate(auditInterface,opts)
 const axe=await new AxeBuilder({page:p}).analyze()
 console.log(width,'audit',audit.findings.length,JSON.stringify(audit.findings.slice(0,2)), 'axe',axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' '))]))
 save(width+'-audit',{opts,audit,violations:axe.violations,incomplete:axe.incomplete})
 for(const param of [2,{factor:2,includeRoot:false}]){
 const enlarged=await p.evaluate(enlargeText,param)
 const tag=width+'-'+(param===2?'root':'text')
 const measured=await p.evaluate(auditInterface,opts)
 const dims=await p.evaluate(()=>({doc:document.documentElement.scrollWidth,innerWidth,rows:document.querySelector('#invoiceRows').clientHeight,total:document.documentElement.scrollHeight}))
 save(tag,{opts,dims,measured,enlarged})
 console.log(tag,enlarged.complete,dims,measured.findings.length,JSON.stringify(measured.findings.slice(0,1)))
 await p.screenshot({path:'output/'+runId+'-'+tag+'.png',fullPage:true})
 await p.evaluate(restoreText)
 }
 await p.context().close()
 }
})

