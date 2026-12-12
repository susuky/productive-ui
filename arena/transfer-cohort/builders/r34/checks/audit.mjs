import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import fs from 'node:fs'
const name=process.argv[2]||'initial'
const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
const ctx=await browser.newContext({offline:true})
const page=await ctx.newPage()
const audit={},errors=[]
page.setDefaultTimeout(3000)
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
async function check(prefix,axe=false,capture=true){
 const a=await page.evaluate(auditInterface)
 if(capture)await page.screenshot({path:'checks/'+name+prefix+'.png',fullPage:true})
 if(axe){
 try{
 const report=await new AxeBuilder({page}).analyze()
 a.axe=report.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])
 }catch(e){a.issue=e.message}
 }
 audit[prefix]=a
 console.log(prefix,a.findings.length,JSON.stringify(a.findings.slice(0,2)),JSON.stringify(a.axe||a.issue||''))
}
try{
 await page.goto(new URL('../app/index.html',import.meta.url).href)
 for(const [width,height] of [[1360,800],[390,700],[320,568]]){
 await page.setViewportSize({width,height})
 await check(width+'-main',true)
 await page.locator('.edit').nth(2).click()
 await check(width+'-edit',true)
 await page.keyboard.press('Escape')
 await page.evaluate(()=>window.scrollTo(0,0))
 for(const includeRoot of [true,false]){
 await page.evaluate(enlargeText,{factor:2,includeRoot})
 await check(width+'-big'+includeRoot,false,false)
 await page.evaluate(restoreText)
 }
 }
}finally{fs.writeFileSync('checks/'+name+'-audit.json',JSON.stringify({audit,errors},null,1));await browser.close()}
