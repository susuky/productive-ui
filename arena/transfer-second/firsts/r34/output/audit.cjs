const fs=require('fs')
const AxeBuilder=require('@axe-core/playwright').default
const out='output/'+process.argv[2]
require('./run.cjs')(async visit=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const report=[]
 for(const [w,h] of [[320,568],[390,844],[1280,800],[768,650]]) {
   const p=await visit(w,h)
   const snap=async stage=>{
     const audit=await p.evaluate(auditInterface)
     const ax=stage==='normal'||stage==='warning'? (await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id,details:v.nodes.map(n=>[n.target,n.failureSummary])})):[]
     report.push({w,h,stage,audit,ax})
     console.log(w,stage,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'findings',JSON.stringify(audit.findings.reduce((map,i)=>(map[i.rule]=(map[i.rule]||0)+1,map),{})), 'axe',ax.map(i=>i.id))
     fs.writeFileSync(out+'-audit.json',JSON.stringify(report,null,2))
     await p.screenshot({path:out+'-'+w+'-'+stage+'.png'})
   }
   await snap('normal')
   await p.locator('[data-id=studio-21]').click()
   await p.fill('#x','101.8');await p.press('#x','Enter')
   await p.evaluate(()=>scrollTo(0,0))
   await snap('warning')
   await p.click('#undo')
   await p.evaluate(enlargeText,2)
   await snap('root')
   await p.evaluate(restoreText)
   await p.evaluate(enlargeText,{factor:2,includeRoot:false})
   await snap('fixed')
   await p.evaluate(restoreText)
   await p.close()
 }
})
