import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
const out='checks/'+process.argv[2]+'-'
try {
for(const width of [1280,320,390]){
const context=await browser.newContext({viewport:{width,height:width===320?568:width===390?844:800},hasTouch:width<400})
const page=await context.newPage()
page.on('pageerror',e=>console.log('pageerror',String(e)))
await page.goto(pathToFileURL(process.cwd()+'/app/index.html').href)
console.log(width,await page.locator('body').innerText())
const shot = label=>page.screenshot({path:out+width+'-'+label+'.png',fullPage:true})
await shot('cold')
const scan=async label=>{
const result=await page.evaluate(auditInterface)
let violations
try{violations=(await new AxeBuilder({page}).analyze()).violations}catch(e){violations=[{id:String(e)}]}
writeFileSync(out+width+'-'+label+'.json',JSON.stringify({result,violations},null,2))
console.log(width,label,'findings',JSON.stringify(result.findings).slice(0,600),'axe',violations.map(x=>[x.id,x.nodes?.map(n=>n.target)]))
}
await scan('cold')
await page.selectOption('#pick','P02')
await page.selectOption('#destination','S1')
await page.locator('#editor .primary').click()
await shot('error')
await scan('error')
for(const includeRoot of [true,false]){
 await page.evaluate(enlargeText,{factor:2,includeRoot})
 const metrics=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('button,select,label,div,p')].filter(n=>n.scrollWidth>n.clientWidth+2).map(el=>el.id||el.className)}))
 console.log(width,includeRoot,metrics)
 await shot('zoom'+includeRoot)
 await page.evaluate(restoreText)
}
await page.locator('[data-note=P03]').click()
await page.screenshot({path:out+width+'-note.png'})
await scan('note')
await context.close()
}
}finally{await browser.close()}
