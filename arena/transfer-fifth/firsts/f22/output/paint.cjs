const test=require('./harness.cjs'),fs=require('node:fs')
const Axe=require('@axe-core/playwright').default
const output='output/'+(process.argv[2]||'first')+'-'
test(async client=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const [w,h] of [[1280,850],[320,550],[390,700]]){
  const page=await client(w,h)
  async function inspect(state,checks=true){
    const prefix=output+w+'-'+state
    await page.screenshot({path:prefix+'.png'})
    if(w===1280||w===320||w===390) await page.screenshot({path:prefix+'.jpg',type:'jpeg',quality:65})
    const geom=await page.evaluate(()=>({width:document.documentElement.scrollWidth,modal:document.querySelector('dialog')?.scrollWidth,target:document.activeElement.id,box:[...document.querySelectorAll('input,select,button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.id,el.scrollWidth,el.clientWidth])}))
    if(checks){
      const rendered=await page.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
      const axe=await new Axe({page}).analyze()
      fs.writeFileSync(prefix+'.json',JSON.stringify({rendered,axe,geom},null,2))
      console.log(w,state,geom,'axe',axe.violations.map(x=>x.id),axe.incomplete.map(x=>x.id),'render',rendered.findings?.length,JSON.stringify(rendered.findings?.slice(0,1))?.slice(0,400))
    }else console.log(w,state,geom)
  }
  await inspect('initial')
  await page.locator('#ranking [data-index="2"]')[w<500?'tap':'click']()
  await page.fill('#nominal','550')
  await inspect('active')
  if(w!==390)for(const includeRoot of [true,false]){
    const state='large'+includeRoot
    const init=await page.evaluate(enlargeText,{factor:2,includeRoot})
    await inspect(state,false)
    await page.fill('#nominal','400')
    const rerender=await page.evaluate(observeEnlargedText,'corrected')
    fs.writeFileSync(output+w+'-'+state+'.json',JSON.stringify({init,rerender}))
    await page.evaluate(restoreText)
    await page.fill('#nominal','550')
  }
  await page.locator('#apply')[w<500?'tap':'click']()
  await inspect('risk',false)
  await page.locator('#compare')[w<500?'tap':'click']()
  await inspect('compare')
  await page.context().close()
 }
})
