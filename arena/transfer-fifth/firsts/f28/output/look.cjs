const {exercise}=require('./base.cjs'), fs=require('fs')
const {AxeBuilder}=require('@axe-core/playwright')
const group=process.argv[2]||'first'
exercise(async (b,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const reports={}
 for (const [width,height] of [[1366,768],[390,740],[320,568],[810,690]]){
  const context=await b.newContext({viewport:{width,height},hasTouch:width<600});const p=await context.newPage()
  p.on('pageerror',e=>console.log('PAGE',e.message))
  p.setDefaultTimeout(2500)
  await p.goto(url)
  async function inspect(name,axe=true,full=true){
   const id=group+'-'+width+name
   await p.screenshot({path:'output/'+id+'.png',fullPage:full})
   const report=await p.evaluate(auditInterface)
   const a=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0]?.failureSummary]):[]
   console.log(id,report.findings.length,[...new Set(report.findings.map(f=>f.rule))],a.map(v=>[v[0],v[1].length]))
   reports[id]={report,axe:a}
  }
  await inspect('')
  if(width!==810){
   await p.click('#compare')
   await inspect('compare',true,false)
   await p.keyboard.press('Escape')
   await p.click('#add')
   await inspect('add',true,false)
   await p.keyboard.press('Escape')
   for (const [suffix,opt] of [['large',2],['fixed',{factor:2,includeRoot:false}]]){
     await p.evaluate(enlargeText,opt)
     await inspect(suffix,false)
     await p.evaluate(restoreText)
   }
  }
  await context.close()
  fs.writeFileSync('output/'+group+'.json',JSON.stringify(reports,null,2))
 }
})
