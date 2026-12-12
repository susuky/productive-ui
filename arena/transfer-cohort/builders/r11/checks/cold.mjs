import {chromium} from 'playwright'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const data=mkdtempSync('checks/offline-')
const url=new URL('../app/index.html',import.meta.url).href
async function start(){
 const c=await chromium.launchPersistentContext(data,{offline:true,headless:true})
 const p=c.pages()[0];p.setDefaultTimeout(2000)
 await p.goto(url);return [c,p]
}
try{
 const [a,p]=await start()
 const v=p.locator('.row:nth-child(3) [data-key=volume]')
 await v.click();await p.keyboard.press('Control+a');await p.keyboard.type('215.73054')
 await p.keyboard.press('Tab')
 await a.close()
 const [b,q]=await start()
 const field=q.locator('.row:nth-child(3) [data-key=volume]')
 await field.focus();assert.equal(await field.inputValue(),'215.73054')
 await q.locator('#undo').click()
 await field.focus();assert.equal(await field.inputValue(),'240')
 await b.close();console.log('cold offline return, keyboard typing and undo after full browser restart passed')
}finally{rmSync(data,{recursive:true,force:true})}
