const fs=require('node:fs')
const AxeBuilder=require('@axe-core/playwright').default
const tag=process.env.TAG||'audit1'
const logs=[]
require('./host.cjs')(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
  const p=await open(width,height)
  const hit=async id=>width>760?p.locator('#'+id).click():p.locator('#'+id).tap()
  async function audit(state,axe=true) {
    const audit=await p.evaluate(auditInterface)
    const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[]
    logs.push({width,state,audit,violations})
    console.log(width,state,'audit',audit.findings.length,'axe',violations.map(v=>v.id),'manual',audit.manual.length,JSON.stringify(audit.findings.slice(0,2)))
    fs.writeFileSync('output/'+tag+'.json',JSON.stringify(logs,null,2))
  }
  await audit('initial')
  await hit('PAY-903');await hit('INV-2403');await hit('amount')
  await p.keyboard.type('170.07')
  await audit('editing')
  await hit('allocate')
  await audit('allocated')
  for(const options of [2,{factor:2,includeRoot:false}]) {
    const state=options===2?'root':'text'
    await p.evaluate(enlargeText,options)
    await p.screenshot({path:'output/'+tag+'-'+width+'-'+state+'.png',fullPage:true})
    await audit(state,false)
    await p.evaluate(restoreText)
  }
  await hit(width>760?'view':'show-allocations')
  await audit('matches')
  await p.keyboard.press('Escape')
  await hit('files')
  await audit('files')
  await p.context().close()
 }
})
