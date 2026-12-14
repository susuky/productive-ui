require('./test.cjs')(async function inspect({page,shot}){
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
  const {AxeBuilder}=require('@axe-core/playwright')
  const fs=require('node:fs'), name=process.argv[2]||'initial'
  const results={}
  async function inspect(p,key){
    const audit=await p.evaluate(auditInterface)
    const axe=await new AxeBuilder({page:p}).analyze()
    const violations=axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0]?.target])
    const findings=(audit.findings||[]).slice(0,6)
    results[key]={findings,violations,total:audit.findings?.length}
    console.log(key,JSON.stringify({a:findings.slice(0,1),n:audit.findings?.length,v:violations}))
  }
  for(const [w,h] of [[320,480],[1440,900],[390,640]]){
    const p=await page(w,h)
    await inspect(p,w+'desk')
    if(w<800)await p.tap('#switch')
    await p.fill('#search','12')
    if(w<800)await inspect(p,w+'sheet')
    await p.click('[data-next="C-019"]')
    await shot(p,name+'long'+w)
    await p.click('.edit')
    await inspect(p,w+'editor')
    await p.click('#cancel')
    await p.click('#files')
    await inspect(p,w+'files')
    await p.click('#transfer .close')
    const sizes=[]
    for(const factor of [2,{factor:2,includeRoot:false}]){
      await p.evaluate(enlargeText,factor)
      sizes.push(await p.evaluate(()=>['body','#call','#desk','#go','#undo','.top','#sheet','#rows','.stand','.cue','.cue h2'].map(s=>{const el=document.querySelector(s);return [s,el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]})))
      if(w===320)await shot(p,name+'zoom'+(factor===2?'A':'B'))
      await p.evaluate(restoreText)
    }
    results[w+'zoom']=sizes
    console.log(JSON.stringify(sizes[0].filter(([s,w1,w2])=>w2>w1+2)))
    fs.writeFileSync('output/'+name+'Audit.json',JSON.stringify(results,null,2))
    await p.context().close()
  }
})
