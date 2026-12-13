const run=require('./runner.cjs')
run(async({page})=>{
for(const width of [1440,390,320]){
let p=await page(width)
p.on('console',msg=>console.log(msg.type(),msg.text().slice(0,100)))
await p.screenshot({path:'output/second'+width+'.png'})
console.log(await p.locator('aside').innerText({timeout:1000}),await p.locator('#review .node').allTextContents())
let tap=s=>width===1440?p.locator(s).click():p.locator(s).tap()
try{
await tap('#node2')
console.log('selected',await p.locator('#key').textContent())
await tap('#note');await p.keyboard.insertText('First review\nSecond line')
await tap('#node3');console.log('selected',await p.locator('#key').textContent())
await tap('#node2');console.log('note',await p.locator('#note').inputValue())
await tap('#dot');await tap('#settings');await p.waitForTimeout(400)
console.log('settings',await p.locator('#ace_settingsmenu').count())
await p.screenshot({path:'output/settings2-'+width+'.png'})
await p.keyboard.press('Escape')
await p.screenshot({path:'output/second-dot'+width+'.png'})
}catch(e){console.log(String(e).slice(0,650))}
}
}).catch(e=>{console.log(e);process.exitCode=1})
