const {run,shot,paste,out,download}=require('./run.cjs')
const fs=require('node:fs')
const path=require('node:path')
const {default:AxeBuilder}=require('@axe-core/playwright')
const stage=process.argv[2]||'initial'
fs.mkdirSync(out(stage),{recursive:true})
const v1='# Release notes\n\nShipping on Thursday.\n\n### What’s new\n\n- Offline support\n- A faster editor\n\nAvailable worldwide.\n'
const v2=v1.replace('Thursday','Friday').replace('Offline support','Offline editing')
const draft=v2.replace('Friday','Friday, June 19').replace('A faster editor','Better typography\n- More languages')
run(async({page})=>{
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
  for(const [w,h] of [[320,460],[1280,768],[390,540]]){
    const p=await page(w,h)
    let take=label=>shot(p,stage+'/'+w+'-'+label)
    let click=id=>w<400?p.locator(id).tap():p.locator(id).click()
    async function audit(label,root='#versions'){
      const findings=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24})
      const axe=await new AxeBuilder({page:p}).include(root).analyze()
      fs.writeFileSync(out(stage+'/'+w+'-'+label+'.json'),JSON.stringify({findings,axe},null,2))
      console.log(w,label,JSON.stringify(findings).slice(0,350),axe.violations.map(v=>v.id+' '+v.nodes.map(n=>n.target)))
    }
    async function large(label){
      for(const [kind,factor] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
        const report=await p.evaluate(enlargeText,factor)
        await take(label+'-'+kind)
        fs.writeFileSync(out(stage+'/'+w+'-'+label+'-'+kind+'.json'),JSON.stringify(report))
        await p.evaluate(restoreText)
      }
    }
    await take('cold')
    await paste(p,v1)
    await take('editor')
    await click('#versionsButton')
    await take('empty')
    for(const text of [v1,v2]){
      if(text===v2){
        await click('#closeVersions')
        await paste(p,text)
        await click('#versionsButton')
      }
      await p.locator('#versionName').fill('Approved')
      await click('#saveVersion button')
    }
    await take('saved')
    await click('#closeVersions')
    await paste(p,draft)
    await click('#versionsButton')
    await take('list')
    await click('#versionList button:last-child')
    await take('diff')
    await audit('diff')
    if(w!==390)await large('diff')
    if(w<400)await click('#backToList')
    await audit('list')
    if(w!==390)await large('list')
    await click('#closeVersions')
    if(w<400)await click('#moreButton')
    await click('#nightbutton')
    await click('#versionsButton')
    await click('#versionList button:first-child')
    await take('night')
    await audit('night')
    await click('#restoreVersion')
    await take('restored')
    await click('#undoRestore')
    await take('undo')
    await p.context().close()
  }
})
