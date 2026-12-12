import {chromium} from 'playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch(), ctx=await browser.newContext({offline:true}),page=await ctx.newPage()
page.on('pageerror',e=>console.error(e))
page.setDefaultTimeout(2000)
await page.goto(new URL('../app/index.html',import.meta.url).href)
async function shot(name,fullPage=false){
 await page.screenshot({path:'checks/'+name+'.png',fullPage})
 const au=await page.evaluate(auditInterface)
 const w=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
 console.log(name,w,au.findings?.length,JSON.stringify(au.findings||au).slice(0,200))
 writeFileSync('checks/'+name+'.json',JSON.stringify(au))
}
async function axe(name){
 const result=await new AxeBuilder({page}).analyze()
 console.log(name,'axe',result.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))
 writeFileSync('checks/'+name+'-axe.json',JSON.stringify(result.violations))
}
for(const [width,height] of [[1366,840],[390,760],[320,480]]){
 await page.setViewportSize({width,height})
 await page.reload();await page.evaluate(()=>scrollTo(0,0))
 await shot('default'+width,true)
 if(width!==390)await axe('default'+width)
 const target=page.locator('.row').nth(2).locator('input').first()
 await target.evaluate(e=>e.closest('.row').scrollIntoView({block:'center'}))
 await target.fill('2.5')
 await shot('short'+width)
 await page.keyboard.press('Escape')
 await page.locator('#add').click()
 await shot('add'+width)
 if(width===320)await axe('add'+width)
 await page.keyboard.press('Escape')
 for (const o of [2,{factor:2,includeRoot:false}]){
 await page.evaluate(enlargeText,o);await shot('text'+width+(o===2?'big':'fixed'),true);await page.evaluate(restoreText)
 }
}
await browser.close()
