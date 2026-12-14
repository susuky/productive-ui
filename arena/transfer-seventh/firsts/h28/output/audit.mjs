import {run} from './browser.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const folder=process.argv[2]||'output/'
await run(async launch=>{
 for (const [w,h] of [[320,480],[1440,900],[390,640]]) {
   const page=await launch(w,h)
   const checks=[]
   const press=async sel=>w===1440?page.locator(sel).click():page.locator(sel).tap()
   async function inspect(label,axe=true) {
     const result=await page.evaluate(auditInterface)
     const violations=axe?(await new AxeBuilder({page}).analyze()).violations.map(({id,impact,nodes})=>({id,impact,nodes:nodes.map(({target,failureSummary})=>({target,failureSummary}))})):null
     await page.screenshot({path:folder+w+'-'+label+'.png'})
     console.log(w,label,'axe',violations?.map(v=>v.id),'audit',result.findings.map(v=>v.rule+' '+(v.selector||'')+' '+(v.pixels||'')).slice(0,8))
     checks.push({label,result,violations})
     await writeFile(folder+w+'-audit.json',JSON.stringify(checks,null,2))
   }
   await inspect('start')
   await press('[data-id="PAY-903"]')
   await page.screenshot({path:folder+w+'-choose.png'})
   await press('[data-id="INV-2403"]')
   await page.locator('#amount').fill('120.24')
   await inspect('pair')
   await press('#submit')
   await inspect('commit')
   for(const [name,settings] of [['root2',2],['fixed2',{factor:2,includeRoot:false}]]) {
     const report=await page.evaluate(enlargeText,settings)
     console.log(w,name,report.rootFontSize,report.bodyFontSize)
     await inspect(name,false)
     checks.at(-1).enlargement={root:report.rootFontSize,body:report.bodyFontSize,settled:report.settled}
     await page.evaluate(restoreText)
   }
   if(w<500) await press('[data-view=matches]')
   await press('.transaction')
   await inspect('edit')
   await press('#edit .close')
   if(w<500) {
      await press('#menu')
      await inspect('files')
   }
   console.log('errors',page.errors)
   await page.context().close()
 }
})
