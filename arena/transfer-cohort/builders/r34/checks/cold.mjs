import fs from 'node:fs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const directory = fs.mkdtempSync(process.cwd()+'/checks/profile-')
const url=new URL('../app/index.html',import.meta.url).href
let context
async function open(){
 context=await chromium.launchPersistentContext(directory,{headless:true,args:['--disable-gpu'],offline:true,viewport:{width:320,height:568}})
 const page=context.pages()[0]
 page.setDefaultTimeout(2600)
 await page.goto(url)
 return page
}
try{
 let page=await open()
 const key=k=>page.keyboard.press(k)
 const text=id=>page.locator('#'+id).innerText()
 await page.locator('#stockEdit').focus()
 await key('Enter')
 await key('Tab')
 await key('Tab')
 assert.equal(await page.evaluate(()=>document.activeElement.id),'in-available')
 await key('Control+a')
 await page.keyboard.type('100.099')
 await key('Enter')
 assert.match(await text('remaining'),/<0.01/)
 assert.match(await text('balanceLabel'),/Short/)
 await context.close()
 page=await open()
 assert.match(await text('balanceLabel'),/Short/)
 await key('Control+z')
 assert.equal(await text('remaining'),'19.90 mL')
 await key('Control+Shift+z')
 assert.match(await text('balanceLabel'),/Short/)
 await page.locator('#stockEdit').focus()
 await key('Enter')
 await key('Tab')
 await key('Tab')
 await key('Control+a')
 await page.keyboard.type('100.10')
 await key('Enter')
 assert.equal(await text('remaining'),'0.00 mL')
 assert.match(await text('balanceLabel'),/Stock left/)
 console.log('PASS persisted history after terminating and relaunching offline; exact zero vs 0.001 shortage')
 await page.locator('.edit').last().focus()
 await key('Enter')
 const controls=await page.locator('#apply').evaluate(button=>{
  const r=button.getBoundingClientRect()
  return {visible:r.bottom<innerHeight && r.top>0,clear:document.elementFromPoint(r.x+3,r.y+10)===button}
 })
 assert.deepEqual(controls,{visible:true,clear:true})
 await key('Escape')
 assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('edit')),true)
 await page.locator('#export').focus()
 await key('Enter')
 await key('Tab')
 assert.equal(await page.evaluate(()=>document.activeElement.id),'json')
 await key('Tab')
 const d=page.waitForEvent('download')
 await key('Enter')
 await (await d).saveAs('checks/keyboard.csv')
 console.log('PASS 320px save button visible, edge hit, keyboard form, Escape focus, keyboard CSV')
} finally {await context?.close();fs.rmSync(directory,{recursive:true,force:true})}
