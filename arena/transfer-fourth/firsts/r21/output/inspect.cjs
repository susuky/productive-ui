const check=require('./check.cjs'), fs=require('node:fs')
check(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for (const [w,h] of [[1280,760],[320,480]]) {
  const p=await open(w,h,w<500)
  await p.locator('#file').setInputFiles('input/samples/round.json')
  await p.waitForSelector('#editor:not([hidden])')
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const audit=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
  const report=await p.evaluate(()=>axe.run())
  const v=report.violations.map(it=>[it.id,it.nodes.map(n=>n.target)])
  console.log(w,'axe',JSON.stringify(v),report.incomplete.map(it=>it.id))
  console.log('audit',Object.keys(audit),JSON.stringify(audit.findings||audit.issues).slice(0,2200))
  const measures=[]
  for (const includeRoot of [true,false]) {
   const record=await p.evaluate(enlargeText,{factor:2,includeRoot})
   const dims=await p.evaluate(()=>Object.fromEntries(['html','h1','#editor','#name','#x','#save','.fields','nav','body','#map'].map(sel=>{
     const e=document.querySelector(sel)
     const {x,y,width,height}=e.getBoundingClientRect()
     return [sel,[x,y,width,height,e.scrollWidth,e.scrollHeight,getComputedStyle(e).fontSize]]
   })))
   console.log(w,includeRoot,dims)
   await p.screenshot({path:'output/large-'+w+'-'+includeRoot+'.png'})
   const follow=await p.evaluate(observeEnlargedText,'open-editor')
   measures.push({record,dims,follow})
   await p.evaluate(restoreText)
  }
  fs.writeFileSync('output/'+(process.argv[2]||'inspect')+w+'.json',JSON.stringify({audit,report,measures}))
 }
})
