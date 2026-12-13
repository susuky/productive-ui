const {AxeBuilder}=require('@axe-core/playwright')
require('./harness.cjs')(async({newPage,url,snap,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 await Promise.all([[1366,768],[390,844],[320,568]].map(async([w,h])=>{
  const p=await newPage(w,h);await p.goto(url)
  for(const type of ['first','selected']){
    if(type==='selected'){await p.click('#sample');await p.waitForSelector('#editor')}
    const audit=await p.evaluate(auditInterface)
    const axe=await new AxeBuilder({page:p}).analyze()
    fs.writeFileSync('output/audit-'+type+w+'.json',JSON.stringify({audit,violations:axe.violations},null,2))
    console.log(type,w,JSON.stringify({axe:axe.violations.map(v=>[v.id,v.nodes.slice(0,3).map(x=>x.target)]),audit:(audit.findings||[]).slice(0,5)}))
  }
  for(const [i,opt] of [2,{factor:2,includeRoot:false}].entries()){
    await p.evaluate(enlargeText,opt)
    console.log('large',w,i,await p.evaluate(()=>Array.from(document.querySelectorAll('body,header,main,#records,#editor,.editorbar,.fields,.formend')).map(el=>[el.id||el.className||el.tagName,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])))
    await snap(p,'large'+w+'-'+i)
    await p.evaluate(restoreText)
  }
 }))
})
