const run=require('./preview.cjs'),fs=require('node:fs')
const AxeBuilder=require('@axe-core/playwright').default
const name=process.argv[2]||'first'
run(async(b,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 await Promise.all([[1340,850],[390,800],[320,524]].map(async ([width,height])=>{
  const ctx=await b.newContext({viewport:{width,height},hasTouch:width<500,isMobile:width<500})
  const p=await ctx.newPage()
  let prefix='output/'+name+'-'+width
  p.on('pageerror',err=>console.log(err))
  await p.goto(url)
  const check=async stage=>{
    const path=prefix+stage
    await p.screenshot({path:path+'.png'})
    const audit=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
    const axe=await new AxeBuilder({page:p}).analyze()
    fs.writeFileSync(path+'.json',JSON.stringify({audit,axe}))
    console.log(width,stage,JSON.stringify(audit.findings?.slice(0,3)).slice(0,900),axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,3)]),axe.incomplete.map(v=>v.id))
  }
  await check('home')
  await p.locator('.part').first()[width<500?'tap':'click']()
  await check('edit')
  for(const includeRoot of [true,false]){
    const title=prefix+(includeRoot?'large':'fixed')
    const measure=await p.evaluate(enlargeText,{factor:2,includeRoot})
    fs.writeFileSync(title+'.json',JSON.stringify(measure))
    await p.screenshot({path:title+'.png'})
    const info=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('dialog').scrollWidth,...['html','body','#heading','#f-nominal','#ok'].map(s=>getComputedStyle(document.querySelector(s)).fontSize)])
    console.log(width,includeRoot,info)
    await p.evaluate(restoreText)
  }
  await p.close()
 }))
})
