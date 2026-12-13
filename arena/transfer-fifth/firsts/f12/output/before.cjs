require('./base.cjs')(async(b,url)=>{
 await Promise.all([[1280,760],[390,640],[320,480]].map(async([width,height])=>{
 const page=await b.newPage({viewport:{width,height}, isMobile:width<500,hasTouch:width<500});
 page.on('pageerror',e=>console.log(e.message))
 await page.goto(url)
 await page.waitForTimeout(1300)
 if(width===320) console.log((await page.locator('body').ariaSnapshot()).slice(0,4000));
 await page.screenshot({path:'output/before'+width+'.jpg',quality:72})
 }))
})
