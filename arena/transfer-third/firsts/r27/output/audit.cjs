const {AxeBuilder}=require('@axe-core/playwright')
const phase=process.argv[2]||'initial'
const {inspect}=require('node:util')
require('./with-browser.cjs')(async({page,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const summary={}
 for (const [w,h] of [[320,568],[390,844],[1366,768]]){
  const p=await page(w,h)
  const id=w+'x'+h
  const frames=summary[id]={}
  async function analyze(label,runAxe=true){
   const audit=await p.evaluate(auditInterface)
   const results={audit}
   if(runAxe){
    const axe=await new AxeBuilder({page:p}).analyze()
    results.axe=axe.violations
   }
   frames[label]=results
   fs.writeFileSync('output/'+phase+'-audit.json',JSON.stringify(summary,null,2))
   console.log(id,label,'audit',audit.findings.length,audit.findings.length&&audit.findings[0],'axe',results.axe?.map(v=>v.id+' '+v.nodes.length+' '+v.nodes[0].target))
   return results
  }
  await analyze('initial')
  await p.setInputFiles('#file','input/samples/evening-shift.json')
  await p.waitForFunction(()=>document.querySelector('#room').innerText.includes('交誼廳'))
  await analyze('imported')
  await p.locator('.states label').nth(1).click()
  await p.fill('#note',' 燈具故障\n請工程部協助 ')
  await p.click('#save')
  await analyze('saved',w===320)
  if(w!==390) for(const includeRoot of [true,false]){
    const label='double-'+(includeRoot?'root':'fixed')
    const enlarged=await p.evaluate(enlargeText,{factor:2,includeRoot})
    const results=await analyze(label,false)
    results.enlarged=enlarged
    results.geometry=await p.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,viewportWidth:innerWidth}))
    console.log(label,results.geometry)
    await p.screenshot({path:'output/'+phase+'-'+w+'-'+label+'.png',fullPage:true})
    await p.evaluate(restoreText)
  }
  await p.close()
 }
 fs.writeFileSync('output/'+phase+'-audit.json',JSON.stringify(summary,null,2))
})
