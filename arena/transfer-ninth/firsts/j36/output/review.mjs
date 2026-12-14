import { run } from './harness.mjs'
import { readFile } from 'node:fs/promises'
import { auditInterface } from '../guide/scripts/audit-interface.mjs'
import { enlargeText, restoreText } from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
const api=await readFile('input/inputs/api.txt','utf8')
const label=process.argv[2]||'review'
await run(async({page,context,origin,touch,shot,width})=>{
 const id=x=>page.getByTestId(x)
 const btn=name=>page.getByRole('button',{name})
 const root='[data-testid="export-dialog"]'
 const inspect=async state=>{
   const audit=await page.evaluate(auditInterface,{root})
   console.log(state,'audit',audit.findings?.length,JSON.stringify(audit.findings).slice(0,750))
   const ax=await new AxeBuilder({page}).include(root).analyze()
   console.log(state,'axe',JSON.stringify(ax.violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])).slice(0,500))
 }
 await context.grantPermissions(['clipboard-write','clipboard-read'],{origin})
 await page.evaluate(text=>navigator.clipboard.writeText(text),api)
 await page.keyboard.press('Control+v')
 await page.waitForTimeout(2700)
 await touch(id('export-button'))
 await touch(btn(/preview\]/))
 await inspect('text')
 await touch(id('export-svg'))
 await inspect('svg')
 await touch(btn(/wrap/))
 await inspect('menu')
 await touch(page.getByRole('menuitemradio',{name:/apostrophe/}))
 await touch(id('view-button'))
 await touch(btn(/go dark/))
 await touch(id('export-button'))
 await touch(id('export-svg'))
 if(width===390)await shot(label+'-dark')
 await inspect('dark')
 for (const mode of [2,{factor:2,includeRoot:false}]){
   await page.evaluate(enlargeText,mode)
   await page.waitForTimeout(100)
   const el=await id('export-dialog').evaluate(e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,Array.from(e.querySelectorAll('button,a')).filter(t=>t.scrollWidth>t.clientWidth+1||t.getBoundingClientRect().right>innerWidth).map(t=>t.innerText)])
   console.log(mode,'200%',el)
   if(width===320 && mode===2)await shot(label+'-200')
   await page.evaluate(restoreText)
 }
})
