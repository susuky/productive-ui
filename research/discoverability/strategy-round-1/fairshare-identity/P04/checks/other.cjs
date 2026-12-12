const {chromium} = require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs = require('node:fs')
;(async()=>{
 const b = await chromium.launch({args:['--disable-gpu']})
 const page = await b.newPage({viewport:{width:1440,height:900}})
 const url='https://tools.knittinghiyori.com/bill-split-calculator/'
 page.setDefaultTimeout(4200)
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:16000})
 await page.selectOption('#bs-cur','USD')
 await page.fill('#bs-mname','Jo,Ash')
 await page.click('#bs-madd')
 await page.click('button[data-v="0"][aria-pressed]:has-text("不收")')
 console.log(await page.locator('button, input').evaluateAll(els=>els.filter(e=>/(Jo|Ash)/.test(e.textContent)).map(e=>e.outerHTML.slice(0,200))))
 const items=[['Noodles','20','Jo'],['Rice','10','Ash'],['Table fee','10','All']]
 for(const [item,price,diner] of items){
  await page.fill('#bs-iname',item)
  await page.fill('#bs-iprice',price)
  if(diner==='All')await page.click('#bs-iall')
  else await page.locator('button[data-v]').filter({hasText:diner}).first().click()
  await page.click('#bs-iadd')
 }
 await page.fill('#bs-dc','8')
 await page.fill('#bs-bill','32')
 await page.locator('#bs-bill').blur()
 const text=(await page.locator('body').innerText()).slice(450,1400)
 console.log(text)
 fs.writeFileSync('checks/competitor.json',JSON.stringify({time:new Date().toISOString(),url,items,feeRate:0,discount:8,expected:32,text},null,2))
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
