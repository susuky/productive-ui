import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch()
try{
const ctx=await browser.newContext({offline:true,hasTouch:true,viewport:{width:320,height:540}})
let p=await ctx.newPage()
const url=new URL('../app/index.html',import.meta.url).href
await p.goto(url)
const check=await p.evaluate(()=>{
 const stock={concentration:10,available:0.3}, rows=Array.from({length:3},()=>({volume:1,concentration:1}))
 const x=calculate({stock,mixtures:rows})
 const y=calculate({stock:{...stock,available:0.29999},mixtures:rows})
 return [x.short,x.left,x.stock,x.water,y.short,y.left,fmt(1.005)]
})
assert.deepEqual(check,[false,'0.00','0.30','2.70',true,'0.00','1.01'])
console.log('exact exhaustion, sub-cent deficit and decimal half-tie passed')
await p.locator('#details').tap()
await p.locator('[name=notes]').fill('Hello, "dye"\n第三桌 & Mei')
await p.locator('#commit').tap()
await p.locator('.identity').first().tap()
await p.locator('#commit').tap()
await p.close()
p=await ctx.newPage()
await p.goto(url)
assert.equal(await p.locator('#notes').innerText(),'Hello, "dye"\n第三桌 & Mei')
await p.locator('#undo').tap()
assert.equal(await p.locator('#notes').innerText(),JSON.parse(fs.readFileSync('app/mixtures.json')).notes)
console.log('touch edit Unicode notes, no-op save, close tab and reopen then undo passed')
const a=p.locator('article').first()
await a.locator('.caption').first().tap()
assert(await a.locator('input').first().evaluate(e=>document.activeElement===e))
await p.keyboard.press('Control+a')
await p.keyboard.type('1.3456')
await p.keyboard.press('Enter')
await a.locator('.field').nth(1).tap({position:{x:2,y:20}})
assert(await a.locator('input').nth(1).evaluate(e=>document.activeElement===e))
console.log('touch caption and inner edge focus passed')
}finally{await browser.close()}
