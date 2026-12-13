const {start,fs}=require('./common.cjs')
const AxeBuilder=require('@axe-core/playwright').default
const pass=process.argv[2]
const file=(id,data)=>fs.writeFileSync('output/'+pass+id+'.json',JSON.stringify(data))
;(async()=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText,observeEnlargedText}=await import('../guide/scripts/text-enlargement.mjs')
await start(async(browser,url)=>{
for(const width of [1280,390,320]){
 const context=await browser.newContext({viewport:{width,height:width>600?850:width===390?780:500},hasTouch:width<600})
 const p=await context.newPage()
 const log=[]
 p.on('pageerror',e=>log.push(e.stack))
 p.setDefaultTimeout(3000)
 await p.goto(url)
 const cap=async state=>{
  const key=width+'-'+state
  const root=state==='main'?'body':'#modal'
  const audit=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24})
  const axe=await new AxeBuilder({page:p}).analyze()
  file(key,{audit,axe})
  console.log(key,JSON.stringify({findings:(audit.findings||[]).slice(0,3),all:audit.findings?.length,axe:axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,2)]),incomplete:axe.incomplete.map(v=>v.id)}).slice(0,1200))
  await p.screenshot({path:'output/'+pass+key+'.png'})
 }
 const enlarge=async (test,type)=>{
  const extra=test?'fixed':'root'
  const key=width+'-'+type+'-'+extra
  const stats=await p.evaluate(enlargeText,{factor:2,includeRoot:!test})
  const obs=await p.evaluate(()=>({body:getComputedStyle(document.body).fontSize,root:getComputedStyle(document.documentElement).fontSize,width:document.documentElement.scrollWidth,heading:getComputedStyle(document.querySelector('h1')).fontSize,fields:[...document.querySelectorAll('dialog input')].map(el=>[el.id,getComputedStyle(el).fontSize,el.scrollWidth,el.clientWidth]),dialog:document.querySelector('dialog').scrollWidth}))
  const audit=await p.evaluate(auditInterface,{root:type==='main'?'body':'#modal',minTextPx:12,targetPx:24})
  file(key,{stats,obs,audit})
  console.log(key,JSON.stringify(obs),audit.findings?.length)
  await p.screenshot({path:'output/'+pass+key+'.png',fullPage:type==='main'})
  if(type==='editor'){
   await p.locator('#in-upper').fill('0.097')
   const changed=await p.evaluate(observeEnlargedText,'changed')
   file(key+'-rerender',changed)
   await p.locator('#editForm [type=submit]').scrollIntoViewIfNeeded()
   await p.screenshot({path:'output/'+pass+key+'-apply.png'})
  }
  await p.evaluate(restoreText)
 }
 await cap('main')
 for(const test of [false,true])await enlarge(test,'main')
 await p.locator('.part').first().click()
 await cap('editor')
 await p.locator('#in-upper').fill('-0.1')
 await p.locator('#editForm [type=submit]').click()
 await cap('error')
 await p.locator('#in-upper').fill('0.050')
 for(const test of [false,true])await enlarge(test,'editor')
 await p.locator('#editForm [type=submit]').click()
 await p.locator('#compare').click()
 await cap('compare')
 console.log('errors',log)
 await context.close()
}
})
})()
