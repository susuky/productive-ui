require('./runner.cjs')(async({open})=>{
const p=await open(320)
await p.locator('#dot-btn').tap()
console.log(await p.locator('#editor span').evaluateAll(e=>e.filter(x=>x.textContent==='rankdir').map(x=>x.className)))
await p.locator('#find').tap();await p.waitForTimeout(200)
console.log((await p.locator('.ace_search').innerHTML()).slice(0,1300))
await p.keyboard.press('Escape');await p.locator('#settings').tap();await p.waitForTimeout(150)
console.log((await p.locator('#ace_settingsmenu').innerHTML()).replace(/<option.*?<\/option>/g,'').slice(0,2400))
})
