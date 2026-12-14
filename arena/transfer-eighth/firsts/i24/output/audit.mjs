import {run} from './host.mjs'
import AxeBuilder from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {writeFile} from 'node:fs/promises'
const pass=process.argv[2]||'first'
const output=[]
await run(async({open})=>{
for (const w of [320,390,1440]){
 const page=await open(w,'site/#fixtures/workshop.sql')
 const click=async selector=>w===1440?page.locator(selector).click():page.locator(selector).tap()
 async function audit(state){
  await page.waitForTimeout(170)
  const rendered=await page.evaluate(auditInterface)
  const {violations,incomplete}=await new AxeBuilder({page}).analyze()
  const inspect={width:w,state,rendered,violations,incomplete:incomplete.map(i=>i.id)}
  output.push(inspect)
  console.log(w,state,'rendered',rendered.findings,'axe',violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(','))]))
 }
 await audit('initial')
 await click('#save-query')
 await page.keyboard.insertText('Alex Lin · 已付款名單')
 await audit('naming')
 await click('#naming .primary')
 await click('#note-button')
 await page.keyboard.insertText('Email matters\nCheck receipts')
 await audit('active')
 if(w!==1440){await click('#choose');await audit('picker');await click('#close-list')}
 await click('#workspace');await audit('files')
 for(const mode of [2,{factor:2,includeRoot:false}]){
  await page.keyboard.press('Escape')
  await page.evaluate(enlargeText,mode)
  const read=async state=>{
  const rendered=await page.evaluate(auditInterface)
  const dims=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...['#editor','#save-query','#workspace','#query-name'].map(s=>getComputedStyle(document.querySelector(s)).fontSize)])
  console.log('2x',w,mode,state,dims,rendered.findings.map(f=>f.code||f.rule))
  output.push({w,state,mode,dims,rendered})
  }
  await read('active')
  await click('#workspace');await read('workspace')
  await page.keyboard.press('Escape')
  await click('#save-query')
  await page.keyboard.insertText('New name')
  await read('dialog')
  await click('#naming .primary')
  await page.evaluate(restoreText)
 }
 await page.context().close()
}
})
await writeFile('output/audit-'+pass+'.json',JSON.stringify(output,null,2))
