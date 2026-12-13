require('./runner.cjs')(async({browser,url,fs})=>{
 const sample=JSON.parse(fs.readFileSync('input/samples/evening-shift.json'))
 for(const [w,h] of [[1280,800],[320,568]])for(const kind of ['a','b'])for(const scale of [1,.42]){
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:scale,isMobile:w<400,hasTouch:w<400,locale:'zh-TW'})
 await p.addInitScript(data=>window.sample=data,sample)
 await p.goto(url+'output/compare.html?'+kind)
 await p.screenshot({path:'output/'+kind+w+(scale<1?'-small':'')+'.png'})
 if(scale===1){
 await p.locator('#status button').last().click()
 await p.locator('textarea').fill('茶水櫃少一個杯子\n請晚班補上，留意櫃門')
 await p.screenshot({path:'output/'+kind+w+'-edit.png'})
 await p.locator('#save').click()
 await p.locator('#next').click()
 console.log(kind,w,await p.locator('#name').textContent(),await p.evaluate(()=>scrollY))
 }
 await p.close()
 }
})
