require('./serve.cjs')(async(browser,url)=>{
const page=await browser.newPage()
page.on('pageerror',e=>console.error('PAGE',e))
page.on('console',m=>console.log(m.text()))
await page.goto(url)
for (const [width,height] of [[1360,820],[390,665],[320,568],[1024,720],[768,780]]){
 await page.setViewportSize({width,height})
 await page.waitForTimeout(120)
 console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,...['drawing','inspect','standard','unknown'].map(id=>Math.round(document.getElementById(id).getBoundingClientRect().bottom))]))
 await page.screenshot({path:'output/'+(process.argv[2]||'screen')+width+'.png',fullPage:true})
}
})
