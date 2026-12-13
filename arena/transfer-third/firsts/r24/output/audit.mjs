import {run} from './runtime.mjs'
import { auditInterface } from '../guide/scripts/audit-interface.mjs'
import {enlargeText, restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'
const v=process.argv[2]||'first'
await run('site',async(browser,url)=>{
for(const [width,height] of [[320,568],[390,700],[1280,800]]){
 const c=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600})
 const p=await c.newPage()
 p.setDefaultTimeout(2800)
 await p.goto(url)
 await p.locator('#work-file').setInputFiles('output/first-desktop-work.json')
 await p.waitForTimeout(150)
 async function inspect(state,includeAxe=true){
   const prefix='output/'+v+'-'+width+'-'+state
   const options={root:'body',minTextPx:12,targetPx:24}
   const result=await p.evaluate(auditInterface,options)
   const axe=includeAxe?(await new AxeBuilder({page:p}).analyze()).violations.map(({id,impact,nodes})=>({id,impact,nodes:nodes.map(({target,failureSummary})=>({target,failureSummary}))})):[]
   await p.screenshot({path:prefix+'.png'})
   await fs.writeFile(prefix+'.json',JSON.stringify({width,height,state,options,result,axe},null,2))
   const issues=result.findings
   console.log(prefix,issues.length,JSON.stringify(issues.slice(0,2)),axe.map(i=>[i.id,i.nodes.length,i.nodes[0].target]))
   console.log('size',await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.querySelector('header').clientHeight,document.getElementById('inspector').clientHeight,document.getElementById('editor').clientHeight]))
 }
 await inspect('loaded')
 if(width===390) {await p.locator('#show-list').tap();await inspect('list');await p.locator('#show-list').tap()}
 if(width===320) {await p.locator('button.jsoneditor-modes').tap();await inspect('modes',false);await p.keyboard.press('Escape');await p.locator('#target').click()}
 for(const scale of [2,{factor:2,includeRoot:false}]){
    await p.evaluate(enlargeText,scale)
    await p.waitForTimeout(80)
    await inspect(typeof scale==='number'?'zoom':'fixed',false)
    await p.evaluate(restoreText)
 }
 await c.close()
}
})
