import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import fs from 'node:fs'
const b=await chromium.launch()
const suffix=process.argv[2]||'first'
const results={}
for(let width of [1280,390,320]){
let c=await b.newContext({viewport:{width,height:width===320?540:width===390?820:850},hasTouch:width<600,offline:true})
let p=await c.newPage()
p.on('pageerror',e=>console.error(e))
await p.goto(new URL('../app/index.html',import.meta.url).href)
const capture=async (name,full=false)=>{
const key=suffix+width+name
await p.screenshot({path:'checks/'+key+'.png',fullPage:full})
const audit=await p.evaluate(auditInterface)
const axe=await new AxeBuilder({page:p}).analyze()
results[key]={audit,violations:axe.violations}
console.log(key,audit.findings.length,axe.violations.map(v=>v.id),audit.findings.slice(0,2))
}
await capture('initial',true)
let field=p.locator('article').nth(2).getByLabel(/Concentration/)
if(width<600)await field.tap()
await field.fill('1.87523')
await capture('active')
await field.press('Enter')
await p.locator('#add').click()
await capture('add')
await p.keyboard.press('Escape')
for(let root of [true,false]){
await p.evaluate(enlargeText,{factor:2,includeRoot:root})
const data=await p.evaluate(auditInterface)
const key=suffix+width+'large'+root
results[key]=data
console.log(key,data.findings.length,data.findings.slice(0,2))
await p.screenshot({path:'checks/'+key+'.png',fullPage:true})
await p.evaluate(restoreText)
}
await c.close()
}
fs.writeFileSync('checks/'+suffix+'.json',JSON.stringify(results,null,2));await b.close()
