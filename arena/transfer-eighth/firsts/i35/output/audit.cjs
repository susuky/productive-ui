const {default:AxeBuilder}=require('@axe-core/playwright')
const fs=require('fs')
require('./host.cjs')(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const log=[];
 for(const width of [1440,390,320]){
  const page=await open(width)
  const check=async state=>{
   const axe=(await new AxeBuilder({page}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary])
   for(const mode of [null,2,{factor:2,includeRoot:false}]){
    if(mode) await page.evaluate(enlargeText,mode)
    const q=await page.evaluate(auditInterface), overflow=await page.evaluate(()=>[...document.querySelectorAll('dialog[open],.picker,.ticket,#results,.editorBody')].filter(e=>e.scrollWidth-e.clientWidth>1).map(e=>[e.className||e.id,e.scrollWidth-e.clientWidth]))
    const summary=q.findings.reduce((s,f)=>(s[f.rule]=(s[f.rule]||0)+1,s),{})
    console.log(width,state,mode,summary,overflow,mode?'':axe.map(v=>v[0]))
    log.push({width,state,mode,axe:mode?undefined:axe,overflow,findings:q.findings})
    if(mode)await page.evaluate(restoreText)
   }
   fs.writeFileSync('output/'+process.argv[2]+'.json',JSON.stringify(log,null,2))
  }
  await check('loans')
  await page.locator('#newLoan').click()
  await check('member')
  await page.locator('[data-id=M-007]').click()
  await page.locator('[data-id=T-002]').click()
  await page.locator('[data-id=T-003]').click()
  await check('tools')
  if(width<500) {
    await page.locator('#review').click()
    await check('review')
  }
  await page.context().close()
 }
})
