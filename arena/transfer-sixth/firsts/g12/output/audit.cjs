const fs=require('fs'),AxeBuilder=require('@axe-core/playwright').default;
const tag=process.argv[2]||'pass1';
require('./serve.cjs')(async(make,url)=>{
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
  for (const [w,h] of [[320,480],[1440,900],[390,640]]) {
    const p=await make(w,h)
    await p.goto(url);await p.waitForSelector('g.node[role=button]')
    const results = {}
    async function audit(name,axe=true) {
      const a=await p.evaluate(auditInterface)
      const v=axe?(await new AxeBuilder({page:p}).analyze()).violations:[]
      console.log(name,w,a.findings.length,[...new Set(a.findings.map(x=>x.rule))],v.map(x=>[x.id,x.nodes.map(n=>n.target.join(' ')).slice(0,4)]))
      results[name]={a,v}
    }
    await audit('ready')
    await p.locator('[data-key="check_west"] text')[w===1440?'click':'tap']()
    await p.locator('#note').fill('Review α\nCheck final path')
    await p.screenshot({path:'output/'+tag+'-active-'+w+'.png'})
    if(w<700) await p.locator('#more').tap()
    await p.locator('#share')[w===1440?'click':'tap']()
    await audit('share')
    await p.locator('#share-dialog .close').click()
    if(w===320) {
      await p.locator('#more').tap()
      await audit('menu')
      await p.locator('#open').tap()
      await audit('open')
      await p.locator('#open-dialog .close').tap()
    }
    for (const config of [2,{factor:2,includeRoot:false}]) {
      const name=config===2?'double':'fixed';
      await p.evaluate(enlargeText,config)
      await p.screenshot({path:'output/'+tag+'-'+name+'-'+w+'.png'})
      await audit(name,false)
      await p.evaluate(restoreText)
    }
    fs.writeFileSync('output/'+tag+'-audit-'+w+'.json',JSON.stringify(results,null,2))
    await p.context().close()
  }
})
