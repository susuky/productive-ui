const preview=require('./preview.cjs')
const fs=require('node:fs')
preview(async(browser,root)=>{
 const page=await browser.newPage({javaScriptEnabled:false})
 await page.goto(root)
 const out={time:new Date().toISOString(),status:(await page.request.get(root)).status(),title:await page.title(),description:await page.locator('meta[name=description]').getAttribute('content'),canonical:await page.locator('link[rel=canonical]').getAttribute('href'),static:await page.locator('body').innerText(),links:await page.locator('a:visible').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))}
 await page.close()
 out.viewports=[]
 for(const [width,height] of [[320,568],[390,844],[1440,900]]){
   const p=await browser.newPage({viewport:{width,height}})
   await p.goto(root)
   await p.evaluate(()=>document.fonts.ready)
   const dimensions=()=>p.evaluate(()=>({innerWidth,scrollWidth:document.documentElement.scrollWidth,rows:[...document.querySelectorAll('#items article')].filter(e=>e.getBoundingClientRect().bottom<=innerHeight).length,header:document.querySelector('header').clientHeight}))
   const welcome=await dimensions()
   welcome.ctaBottom=await p.locator('[data-create]').evaluate(n=>n.getBoundingClientRect().bottom)
   welcome.exampleBottom=await p.locator('[data-sample]').first().evaluate(n=>n.getBoundingClientRect().bottom)
   await p.locator('[data-sample]').first().click()
   await p.locator('#items article').first().waitFor()
   out.viewports.push({width,height,welcome,work:await dimensions()})
   if(width===390){out.sample=await p.locator('#work').innerText();const [download]=await Promise.all([p.waitForEvent('download'),p.click('#export')]);out.csv=fs.readFileSync(await download.path(),'utf8');out.sampleEqualsCSV=out.csv===fs.readFileSync('site/productive-ui/apps/fairshare/split.csv','utf8')}
   await p.close()
 }
 console.log(JSON.stringify(out,null,2))
})
