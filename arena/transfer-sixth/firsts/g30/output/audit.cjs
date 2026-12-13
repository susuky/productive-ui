const {default:AxeBuilder}=require('@axe-core/playwright')
const name=process.argv[2]||'audit1'
require('./runner.cjs')(async({open,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 for (const width of [320,390,1440]){
   const p=await open(width)
   const action=s=>p.locator(s)[width===1440?'click':'tap']()
   const inspect=async which=>{
     await p.waitForTimeout(100)
     const audit=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
     const axe=await new AxeBuilder({page:p}).analyze()
     const path='output/'+name+'-'+width+'-'+which
     fs.writeFileSync(path+'.json',JSON.stringify({audit,axe},null,2))
     await p.screenshot({path:path+'.png'})
     console.log(which, JSON.stringify(audit.findings.slice(0,5)).slice(0,800),axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))
   }
   await inspect('diagram')
   await action('#share');await inspect('share');await action('#transfer form button')
   if (width===320){
     await action('#tools');await inspect('menu');await action('#tools')
     await action('#dot-btn');await action('#find');await p.waitForTimeout(300);await inspect('find')
     await p.keyboard.press('Escape')
     await action('#settings');await inspect('settings')
   }
   await p.context().close()
 }
})
