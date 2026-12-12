const {chromium} = require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({args:['--disable-gpu']})
 await Promise.all(Object.entries({source:'https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare',owner:'https://github.com/susuky/productive-ui',public:'https://susuky.github.io/productive-ui/apps/fairshare/',hiyori:'https://tools.knittinghiyori.com/bill-split-calculator/',brand:'https://fairshareapp.co.in/',guide:'https://www.buddypay.app/guides/split-restaurant-bill'}).map(async([id,url])=>{
   let page=await browser.newPage()
   let info={url,time:new Date().toISOString()}
   try{
    let response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:14000})
    info.status=response.status()
    info.landed=page.url()
    info.title=await page.title()
    info.text=(await page.locator('body').innerText()).slice(0,750)
    info.links=await page.locator('a').evaluateAll(els=>els.filter(a=>/app[s]?\.apple|play\.google|github\.com\/susuky\/productive-ui$/.test(a.href)).map(a=>[a.textContent,a.href]).slice(0,5))
    if(id==='hiyori')console.log(await page.locator('button,input,select').evaluateAll(els=>els.filter(e=>e.offsetWidth).map(e=>e.outerHTML.slice(0,175)).slice(0,55)))
   }catch(e){info.error=e.message}
   fs.writeFileSync('checks/'+id+'-rendered.json',JSON.stringify(info,null,2))
   console.log(info)
   await page.close()
 }))
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
