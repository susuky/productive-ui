const {run,shot,paste,out,download}=require('./run.cjs')
const fs=require('node:fs')
const {default:AxeBuilder}=require('@axe-core/playwright')
const tag=process.argv[2]||'initial'
fs.mkdirSync(out(tag),{recursive:true})
run(async({page})=>{
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
  for(const w of [320,1280]){
    const p=await page(w,w===320?460:768)
    await paste(p,'# Launch date\n\nShipping on Friday.\n\n- First chance\n- Example\n')
    const audit=async(root,label)=>{
      const findings=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24})
      const axe=await new AxeBuilder({page:p}).include(root).analyze()
      fs.writeFileSync(out(tag+'/'+w+'-'+label+'.json'),JSON.stringify({findings,axe},null,2))
      console.log(w,label,JSON.stringify(findings).slice(0,500),axe.violations.map(v=>v.id+' '+v.nodes.map(n=>n.target)))
    }
    await audit('#navbar','nav')
    await p.evaluate(enlargeText,{factor:2,includeRoot:false});await shot(p,tag+'/'+w+'-editor-fixed');await p.evaluate(restoreText)
    const fixture=out(tag+'/example.json')
    fs.writeFileSync(fixture,JSON.stringify({draft:'# Imported',versions:[]}))
    await p.locator('#versionsButton').click()
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#importJSON').click()])
    await chooser.setFiles(fixture);await p.locator('#transfer').waitFor()
    await audit('#transfer','confirm')
    await p.evaluate(enlargeText,2);await shot(p,tag+'/'+w+'-confirm-root');await p.evaluate(restoreText)
    await p.locator('#cancelTransfer').click();await p.locator('#closeVersions').click()
    await p.context().close()
  }
})
