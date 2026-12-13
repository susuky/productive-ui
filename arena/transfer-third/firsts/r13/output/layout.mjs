import {session} from './session.mjs'
await session(async(browser,url)=>{
 const page=await browser.newPage({viewport:{width:320,height:480},isMobile:true,hasTouch:true})
 for(const name of ['dock','above']){
  await page.goto(url+'output/layout.html'+(name==='above'?'?grid':''))
  await page.screenshot({path:'output/'+name+'.png'})
 }
})
