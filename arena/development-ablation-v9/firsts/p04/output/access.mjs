import {run} from './session.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const prefix=process.argv[2]
await run('site',async session=>{
await Promise.all([[320,480],[390,640],[1440,900]].map(async([w,h])=>{
const {p,snap,act}=await session(w,h,'/library/')
const test=async(name)=>{
const label=prefix+'-'+name
const audit=await p.evaluate(auditInterface)
const axe=await new AxeBuilder({page:p}).analyze()
const report={audit,violations:axe.violations}
const findings=r=>[...new Set(r.findings.map(x=>x.rule+' '+(x.ratio||x.px||'')))]
console.log(w,name,'audit',findings(audit),'axe',axe.violations.map(x=>x.id))
await snap(label)
for(const [key,args] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
await p.evaluate(enlargeText,args)
await snap(label+'-'+key)
report[key]=await p.evaluate(auditInterface)
const abnormal=await p.evaluate(()=>[...document.querySelectorAll('dialog[open], .option, .item, button, .title, .filters, .reviewDetails, .actions, .dates, #results')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>[el.id||el.className,el.scrollWidth,el.clientWidth]))
if(report[key].findings.length||abnormal.length)console.log(w,name,key,findings(report[key]),abnormal.slice(0,3))
await p.evaluate(restoreText)
}
await writeFile('output/'+label+'-'+w+'.json',JSON.stringify(report,null,2))
}
await test('list')
await act('#newLoan');await p.fill('#find','Jamie');await test('names')
await act('.option:has-text("M-007")')
await p.fill('#find','drill');await act('.option:has-text("T-002")');await act('.option:has-text("T-003")');await test('tools')
await act('#review');await test('review')
await p.close()
}))
})
