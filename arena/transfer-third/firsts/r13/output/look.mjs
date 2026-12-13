import {session} from './session.mjs'
await session(async (browser,url)=>{
 const page=await browser.newPage({isMobile:true,hasTouch:true})
 page.on('pageerror',e=>console.log(e.message))
 page.setDefaultTimeout(3000)
 await page.goto(url+'site/')
 for(const [width,height] of [[1366,768],[1040,768],[820,700],[390,844],[320,568],[320,480],[320,420]]){
    await page.setViewportSize({width,height})
    await page.screenshot({path:'output/fresh-'+width+'-'+height+'.png'})
    console.log(width,height,await page.evaluate(()=>[document.body.scrollHeight,...['rooms','details','save','next'].map(id=>{let r=document.getElementById(id).getBoundingClientRect();return [id,r.y,r.height]})]))
 }
 await page.locator('#file').setInputFiles('input/samples/evening-shift.json')
 await page.locator('#room').filter({hasText:'交誼廳'}).waitFor()
 for(const [width,height] of [[320,480],[390,844],[1280,800]]){
   await page.setViewportSize({width,height})
   await page.screenshot({path:'output/imported-'+width+'.png'})
   await page.locator('input[value=完成]').tap()
   await page.screenshot({path:'output/dirty-'+width+'.png'})
   await page.locator('input[value=待檢]').tap()
 }
})
