import {session} from './session.mjs'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
await session(async(browser,url)=>{
 const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}})
 const p=await c.newPage()
 p.setDefaultTimeout(2400)
 await p.goto(url); await p.waitForSelector('#paper [data-id]')
 for(const [width,height] of [[320,568],[390,844],[1280,800]]){
   await p.setViewportSize({width,height})
   await p.locator('#list [data-sticker="studio-21"]').tap()
   await p.locator('#x').fill('101.4')
   await p.locator('#x').blur()
   await p.screenshot({path:'output/verified'+width+'.png'})
   const issues=(await new AxeBuilder({page:p}).analyze()).violations
   await writeFile('output/axe'+width+'.json',JSON.stringify(issues,null,2))
   console.log(width,issues.map(i=>i.id))
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await p.reload();await p.waitForSelector('#paper [data-id]')
 }
 await p.setViewportSize({width:320,height:340})
 for(const k of ['text','x','rotation']){
  const field=p.locator('input[name='+k+']')
  await field.tap()
  await p.screenshot({path:'output/short'+k+'.png'})
  console.log(k,'short viewport field and artwork',await field.boundingBox(),await p.locator('#paper [data-id="studio-20"]').boundingBox())
 }
})

