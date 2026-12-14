const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const label=process.argv[2]||'audit'
require('./lab.cjs')(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const w of [320,390,1440]) {
  const {page:p,act,shot,ctx}=await open(w)
  p.setDefaultTimeout(10000)
  const wait=p.waitForEvent('filechooser')
  await act('#proof-open');await (await wait).setFiles('input/fixtures/harbor.png')
  await p.waitForFunction(()=>State.action_history_index>0&&AppConfig.WIDTH===240)
  async function check(root,name){
   const audit=await p.evaluate(auditInterface,{root})
   let axe=await new AxeBuilder({page:p}).include(root).analyze()
   const report={audit,axe:axe.violations.map(n=>({id:n.id,nodes:n.nodes.map(k=>({target:k.target,reason:k.failureSummary}))}))}
   fs.writeFileSync('output/'+label+'-'+w+'-'+name+'.json',JSON.stringify(report,null,2))
   console.log(w,name,JSON.stringify(audit.findings||[]).slice(0,800),JSON.stringify(report.axe).slice(0,800))
  }
  await check('#proof-tools','toolbar')
  await act('#proof-pin');await act('#proof-compare')
  await p.waitForTimeout(250)
  await shot(label+'-png')
  await check('#proof','review')
  if(w!==390)for(let [scale,key] of [[2,'enlarged'],[{factor:2,includeRoot:false},'fixed']]){
   await p.evaluate(enlargeText,scale);await p.waitForTimeout(200)
   await shot(label+'-'+key)
   const audit=await p.evaluate(auditInterface,{root:'#proof'})
   fs.writeFileSync('output/'+label+'-'+key+'-'+w+'.json',JSON.stringify(audit,null,2))
   console.log(w,key,JSON.stringify(audit.findings||[]).slice(0,800))
   await p.evaluate(restoreText)
  }
  await act('#proof-replace')
  await check('#proof-confirm','confirm')
  await ctx.close()
 }
})
