const AxeBuilder=require('@axe-core/playwright').default
const {strict:assert}=require('node:assert')
const root=process.argv[2]
require('./browser.cjs')(async(browser,url)=>{
 const {auditInterface}=await import(root+'/audit-interface.mjs')
 const {enlargeText,restoreText}=await import(root+'/text-enlargement.mjs')
 for (const [width,height] of [[320,480],[390,640],[1440,900]]) {
  const context=await browser.newContext({viewport:{width,height}})
  const page=await context.newPage()
  page.setDefaultTimeout(2500)
  page.on('pageerror',e=>console.error(e.message))
  await page.goto(url)
  const check=async(state,scale=false)=>{
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    const audit=await page.evaluate(auditInterface)
    const {violations}=await new AxeBuilder({page}).analyze()
    console.log(width,state,JSON.stringify(audit.findings).slice(0,580),JSON.stringify(violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)])))
    if(violations.length || audit.findings.length) process.exitCode=1
    if(scale)for(const opt of [2,{factor:2,includeRoot:false}]) {
      await page.evaluate(enlargeText,opt)
      const dims=await page.evaluate(()=>[document.documentElement.scrollWidth, ...[...document.querySelectorAll('body *')].filter(el=>el.scrollWidth>el.clientWidth+2 && el.clientWidth>0 && !['INPUT','TEXTAREA','SELECT'].includes(el.tagName)).map(el=>el.id||el.className).slice(0,6)])
      console.log('200%',JSON.stringify(dims))
      assert.equal(dims[0],width)
      await page.evaluate(restoreText)
    }
  }
  for(const id of [2101,2103,2104]) await page.click('#PF-'+id+' .toggle')
  await check('catalog',true)
  await page.click('#tray')
  await check('tray',true)
  await page.click('[value="PF-2103"]')
  await check('detail')
  await page.click('#edit')
  await check('edit',true)
  await context.close()
 }
})
