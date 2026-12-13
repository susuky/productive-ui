import fs from 'node:fs'
import {chromium} from 'playwright'
const browser=await chromium.launch({args:['--disable-gpu']})
const rows=[]
for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
 const c=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,permissions:['clipboard-read','clipboard-write']})
 const p=await c.newPage()
 await p.goto('https://susuky.github.io/productive-ui/arena/task-editor-versions.html')
 await p.getByRole('link',{name:'Run this task'}).click()
 await p.locator('#copy-prepare').waitFor()
 const cmd=await p.locator('#prepare-command').innerText()
 await (w<500?p.locator('#copy-prepare').tap():p.locator('#copy-prepare').click())
 await p.waitForTimeout(550)
 const status=await p.locator('#copy-status').innerText()
 const clipboard=await p.evaluate(()=>navigator.clipboard.readText())
 rows.push({w,h,cmd,status,clipboard,match:clipboard===cmd}); await p.screenshot({path:process.env.A+'/copy-'+w+'.png'});await c.close()
}
console.log(JSON.stringify(rows,null,2));await browser.close()
