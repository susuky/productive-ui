const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const tag=process.argv[2]||'a1'
require('./browser.cjs')(async(create,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
 const page=await create(w,h)
 page.setDefaultTimeout(3000)
 await page.goto(url)
 await page.waitForSelector('#stripes li')
 const audit=async state=>{
 const root=await page.evaluate(auditInterface)
 const axe=(await new AxeBuilder({page}).analyze()).violations
 console.log(w,state,'audit',root.findings.length,root.manual.length,JSON.stringify(root.findings.slice(0,2)),'axe',JSON.stringify(axe.map(a=>[a.id,a.nodes.length,a.nodes[0].target])))
 fs.writeFileSync('output/'+tag+w+'-'+state+'.json',JSON.stringify({root,axe},null,2))
 }
 await audit('main')
 for(const opts of [2,{factor:2,includeRoot:false}]){
  await page.evaluate(enlargeText,opts)
  const result=await page.evaluate(auditInterface)
  console.log(w,JSON.stringify(opts),await page.evaluate(()=>[innerWidth,document.body.scrollWidth]),'200%',result.findings.length,JSON.stringify(result.findings.slice(0,1)))
  if(w===320&&opts===2)await page.screenshot({path:'output/'+tag+'big.jpg',quality:88})
  await page.evaluate(restoreText)
 }
 await page.locator('#setup').click()
 await audit('setup')
 await page.keyboard.press('Escape')
 await page.locator('[data-do="yarn"][data-i="1"]').click()
 await audit('pick')
 await page.keyboard.press('Escape')
 if(w<600){
  await page.locator('[data-do="stock"]').tap()
  await audit('stock')
 }
 await page.context().close()
 }
})
