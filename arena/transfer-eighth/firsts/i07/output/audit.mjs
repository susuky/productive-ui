import {open,done,snap} from './base.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import fs from 'node:fs'
const id=process.argv[2]||'a'
const records=[]
async function inspect(p,mode,w){
  const report=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
  const axe=await new AxeBuilder({page:p}).analyze()
  const violations=axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])}))
  const details={mode,w,report,violations,scaled:[]}
  records.push(details)
  console.log(w,mode,'findings',report.findings.length,'manual',report.manual.length,'axe',violations.map(v=>v.id),JSON.stringify(report.findings.slice(0,2)).slice(0,350))
  for(const flag of [true,false]){
    const s=await p.evaluate(enlargeText,flag?2:{factor:2,includeRoot:false})
    const audit=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
    const dims=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('html,#rows,#editor,.editFields,#sheet,#reading,#go,.history,.transport,.toolbar,.now,.dialogBar,.move,.identity,.preview,.columns,.rowtools,header')].filter(el=>el.clientWidth>0).map(el=>[el.id||el.className||el.localName,[el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]])))
    const bad=Object.entries(dims).filter(([id,x])=>x[0]<x[1]-1)
    const measurement={root:s.rootFontSize,body:s.bodyFontSize,complete:s.complete,count:s.elementCount,fontMismatch:s.fontMismatchCount,samples:s.measurements.filter(el=>['go','find','action','position','note','title'].includes(el.id)),findings:audit.findings,dims}
    details.scaled.push(measurement)
    console.log('  scale',flag,s.complete,'issues',audit.findings.length,JSON.stringify(bad))
    if(flag&&w===320)await snap(p,id+'-scale-'+mode)
    await p.evaluate(restoreText)
  }
  fs.writeFileSync('output/'+id+'-audit.json',JSON.stringify(records,null,2))
}
try{
  for(const w of [320,390,1440]){
    const p=await open(w)
    await inspect(p,'initial',w)
    if(w<1000){
      await p.tap('#go')
      await p.tap('#view')
      await inspect(p,'sheet',w)
      await p.tap('[data-edit="C-002"].pencil')
    }else{
      await p.keyboard.press('g')
      await p.locator('#standby button').click()
    }
    await inspect(p,'edit',w)
    await p.context().close()
  }
}finally{await done()}
