import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import fs from 'node:fs'
let b=await chromium.launch({headless:true})
try {
  for(const width of [1280,390,320]){
    const context=await b.newContext({viewport:{width,height:width===320?568:840}})
    const p=await context.newPage()
    await p.goto('file://'+process.cwd()+'/app/index.html')
    async function inspect(tag){
      const a=await p.evaluate(auditInterface)
      const axe=await new AxeBuilder({page:p}).analyze()
      fs.writeFileSync('work/'+width+tag+'.json',JSON.stringify({a,violations:axe.violations}))
      console.log(width,tag,JSON.stringify(a.findings).slice(0,400),JSON.stringify(axe.violations.map(v=>[v.id,v.nodes[0].target])).slice(0,300))
    }
    await inspect('initial')
    await p.click('[data-id=P02]');await p.selectOption('#shelf','S1');await p.click('#move')
    await inspect('invalid')
    await p.screenshot({path:'work/bad'+width+'.png',fullPage:true})
    for(const options of [2,{factor:2,includeRoot:false}]){
      await p.evaluate(enlargeText,options)
      const a=await p.evaluate(auditInterface)
      console.log('text',width,typeof options,await p.evaluate(()=>document.documentElement.scrollWidth),JSON.stringify(a.findings).slice(0,400))
      await p.screenshot({path:'work/text'+width+typeof options+'.png',fullPage:true})
      await p.evaluate(restoreText)
    }
    await p.click('[data-note=P03]');await inspect('dialog'); await context.close()
  }
}finally{await b.close()}
