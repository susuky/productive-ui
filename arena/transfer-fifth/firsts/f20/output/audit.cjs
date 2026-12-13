const work=require('./env.cjs')
const {writeFileSync} = require('fs')
const AxeBuilder=require('@axe-core/playwright').default
const prefix=process.argv[2]||'initial'
work(async open=>{
 const {auditInterface} = await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const width of [320,390,1240]){
  const p=await open(width,width==320?540:850)
  for(const name of ['entry','modal','error']) {
    if(name==='modal') await p.locator('.edit').nth(1).click()
    if(name==='error'){
     await p.fill('#at','2026-05-08T07:30')
     await p.click('#entry .primary')
    }
    const output='output/'+prefix+name+width
    await p.snap(prefix+name+width)
    const audit=await p.evaluate(auditInterface,{root:name==='entry'?'body':'#editor', minTextPx:12,targetPx:24})
    const axe=await new AxeBuilder({page:p}).analyze()
    writeFileSync(output+'.json',JSON.stringify({audit,axe}))
    console.log(width,name,JSON.stringify(audit.findings||audit.issues||audit).slice(0,550), 'axe',axe.violations.map(v=>[v.id, v.nodes[0].target]),'incomplete',axe.incomplete.map(v=>v.id))
    if(name==='error') continue
    for(const includeRoot of [true,false]){
      const result=await p.evaluate(enlargeText,{factor:2,includeRoot})
      await p.snap(prefix+name+width+'-'+includeRoot,name==='entry')
      const size=await p.evaluate(()=>[document.body.scrollWidth,...['#editor','#total','body','h1','#entry .primary'].map(s=>{let x=document.querySelector(s);return [s,x.clientWidth,x.scrollWidth,getComputedStyle(x).fontSize]})])
      writeFileSync(output+'-'+includeRoot+'.json',JSON.stringify({result,size}))
      console.log('enlarged',includeRoot,JSON.stringify(size))
      await p.evaluate(restoreText)
    }
  }
 }
})
