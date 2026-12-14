const run=require('./run.cjs')
const {default:AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const label=process.argv[2]||'audit'
run(async({page,url})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const w of [1440,390,320]){
  const p=await page(w)
  await p.goto(url);await p.waitForSelector('#regions article')
  await p.locator('#find').fill('bell')
  if(w<500)await p.locator('article[data-id=R03] .row').tap()
  else await p.locator('article[data-id=R03] .row').click()
  for(const state of ['main','dialog']){
   if(state==='dialog')await p.locator('#edit').click()
   const audit=await p.evaluate(auditInterface)
   const axe=await new AxeBuilder({page:p}).analyze()
   const result={audit,axe:axe.violations}
   for(const [name,config] of [['double',2],['fixed',{factor:2,includeRoot:false}]]){
    result[name]=await p.evaluate(enlargeText,config)
    console.log(w,state,name,await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelector('#editor').scrollWidth]))
    await p.screenshot({path:'output/'+label+'-'+w+'-'+state+'-'+name+'.png',fullPage:state==='main'})
    await p.evaluate(restoreText)
   }
   fs.writeFileSync('output/'+label+'-'+w+'-'+state+'.json',JSON.stringify(result,null,2))
   console.log(w,state,JSON.stringify(audit.findings||audit).slice(0,1200),JSON.stringify(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,6)])))
  }
  await p.context().close()
 }
})
