import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import fs from 'node:fs'
const b=await chromium.launch(),c=await b.newContext(),page=await c.newPage();
page.setDefaultTimeout(2000);
const shot=async n=>{await page.screenshot({path:'checks/'+n+'.png'})}
const run=async (n,axe=true)=>{
 const a=await page.evaluate(auditInterface);console.log(n,JSON.stringify(a.findings.slice(0,3)),a.findings.length)
 if(axe)try{const r=await new AxeBuilder({page}).analyze();console.log('axe',n,JSON.stringify(r.violations.map(v=>[v.id,v.nodes[0].target])))}catch(e){console.log(e.message)}
 await shot(n)
}
for(let width of [1280,390,320]) {
 await page.setViewportSize({width,height:width>500?720:480})
 await page.goto('file://'+process.cwd()+'/app/index.html')
 await page.setInputFiles('#fileInput','checks/input.md');await page.waitForTimeout(100)
 await run('initial'+width)
 if(width<500) await page.click('#browse')
 await run('nav'+width)
 await page.locator('.jump').nth(10).click()
 await page.click('#mark')
 await run('form'+width)
 await page.fill('#name','Final run-through')
 await page.click('#apply')
 if(width<500) await page.click('#browse')
 await run('marks'+width)
 if(width<500) await page.click('#closeNav')
 await page.click('#readbutton')
 if(width<500)await page.click('#more')
 await page.click('#nightbutton')
 await run('night'+width)
 if(width===320){
   for (let includeRoot of [true,false]) {
    await page.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot})
    await run('big'+includeRoot,false)
    await page.evaluate(restoreText)
   }
   await page.click('#browse')
   await page.evaluate(enlargeText,2)
   await run('bigNav',false)
 }
}
await b.close()
