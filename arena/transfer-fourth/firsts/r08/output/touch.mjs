import {run} from './server.mjs'
import assert from 'node:assert/strict'
await run(async(_,b,url)=>{
const p=await b.newPage({viewport:{width:390,height:667},hasTouch:true,isMobile:true})
p.setDefaultTimeout(3000)
await p.goto(url)
await p.waitForSelector('.record')
await p.locator('#standards tr:last-child .check').tap({position:{x:4,y:12}})
assert.match(await p.locator('#unknowns tr:first-child td:last-child').textContent(),/20\.000000/)
await p.locator('#undo').tap()
assert.match(await p.locator('#unknowns tr:first-child td:last-child').textContent(),/18\.666667/)
await p.locator('#unknowns tr:nth-child(2) .record').tap()
assert.match(await p.locator('#detail').textContent(),/u02/)
await p.screenshot({path:'output/touch.png'})
await p.close();console.log('touch edge, undo, switch ok')
})
