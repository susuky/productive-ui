import {run} from './host.mjs'
import assert from 'node:assert/strict'
await run(async({open})=>{
for (const [width,source] of [[1440,'sqlite'],[390,'sql'],[320,'sqlite']]){
 const page=await open(width,'input/product/#fixtures/workshop.'+source)
 const editor=page.locator('#editor')
 console.log('Actual source',await editor.innerText(),await page.locator('#result').innerText())
 assert.equal(await page.locator('#result tbody tr').count(),8)
 await page.screenshot({path:'output/original-'+width+'.png'})
 if(width>500){
 await page.keyboard.press('Control+a')
 await page.keyboard.insertText("SELECT count(*) FROM confirmed_roster; SELECT 666")
 await page.keyboard.press('Home')
 for(let k=0;k<38;k++)await page.keyboard.press('Shift+ArrowRight')
 console.log('Selection',await page.evaluate(()=>getSelection().toString()))
 await page.keyboard.press('Control+Enter')
 console.log('Selected result',await page.locator('#result').innerText())
 await page.keyboard.press('Control+/')
 await page.locator('[data-arg=bookings]').click()
 console.log('Schema',await page.locator('#result').innerText())
 await page.locator('a[href="settings.html"]').click()
 console.log('Settings',await page.title())
 }else {
 await page.locator('#show-tables').tap()
 await page.locator('[data-arg=workshops]').tap()
 console.log('Touch schema',await page.locator('#result').innerText(), 'Toolbar',await page.locator('#toolbar').isVisible())
 }
 await page.context().close()
}
})
