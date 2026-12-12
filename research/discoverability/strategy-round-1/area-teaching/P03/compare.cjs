const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--disable-gpu']})
try{
await Promise.all(['https://susuky.github.io/productive-ui/apps/area-studio/','https://teach.peabody.kids/area-shapes','https://class.interactivelessons.nl/worksheets/cut-and-move'].map(async url=>{
const p=await b.newPage()
try{
let r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:14000})
if(url.includes('interactivelessons')){
const a=p.locator('a').filter({hasText:/open the related application/i}).first()
if(await a.count())await p.goto(new URL(await a.getAttribute('href'),url).href,{waitUntil:'domcontentloaded',timeout:12000})
}
await p.waitForTimeout(1200)
console.log(new Date(),url,r.status(),p.url(), (await p.locator('body').innerText()).slice(0,1650))
if(url.includes('peabody')) {
const sliders=p.locator('input[type=range]')
for(const i of [1,2,3])await sliders.nth(i).press('ArrowRight')
await sliders.first().press('End')
await p.waitForTimeout(450)
const text=await p.locator('body').innerText()
console.log('Adjusted Peabody parallelogram',text.slice(text.indexOf('Trapezoid'),text.indexOf('Was this useful')))
}
if(url.includes('peabody')) console.log(await p.locator('input[type=range]').evaluateAll(els=>els.map(e=>[e.outerHTML,e.parentElement.innerText,e.value])))
}catch(e){console.log(url,e.message)}
}))
}finally{await b.close()}
})()
