import {run} from './run.mjs'
import assert from 'node:assert/strict'
await run(async (browser,url)=>{
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true})
 p.setDefaultTimeout(3000)
 await p.goto(url+'input/')
 await p.waitForSelector('#list button')
 const shot=name=>p.screenshot({path:'output/'+name+'.png'})
 await shot('original')
 await p.locator('#paper [data-id="studio-21"]').tap()
 console.log('320 × 568 active field',await p.locator('#text').boundingBox(), 'sticker list', await p.locator('#list').boundingBox())
 await p.fill('#text','Late pass');await p.click('#save');await p.reload();await p.waitForSelector('#list button')
 assert.equal(await p.inputValue('#text'),'Late pass')
 await p.click('#right');await p.click('#undo');assert.equal(await p.inputValue('[name="rotation"]'),'0')
 await p.fill('#text','Studio pass')
 await p.evaluate(()=>scrollTo(0,0))
 for(const width of [320,1280]){
 await p.setViewportSize({width,height:width===320?568:800})
 await shot('orig-'+width)
 const style=await p.addStyleTag({content:`
 .workspace{background:#e5e6ed;grid-template-rows:48px 1fr 38px}
 #list button{height:62px}.chip{width:44px!important;height:44px!important}
 .properties{background:white}
 @media(max-width:700px){
 header {padding:6px} header .brand{display:none} 
 .workspace{height:360px} .inventory{order:-1;padding:4px}
 .inventory .section-title,.properties .section-title{display:none}
 #list {display:flex;overflow-x:auto} #list button{flex:none;width:148px}
 .properties {padding:6px}
 form{gap:6px}
 }`})
 await shot('rail-'+width)
 await style.evaluate(el=>el.textContent+=`
 #list button{height:54px}.chip{width:36px!important;height:36px!important}
 .properties:before{content:'✦    Studio pass     ·     2027-03-21'; font-weight:700;color:#1e2234;background:#ffaecd;display:block;padding:12px;border-radius:6px;margin-top:12px}
 @media(max-width:700px){.inventory{order:2}
 .workspace{height:340px}.properties:before{margin:0 0 6px}
 }`)
 await shot('selected-'+width)
 }
})
