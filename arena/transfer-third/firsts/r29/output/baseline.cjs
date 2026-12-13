require('./browser.cjs')(async(browser,url)=>{
  for (const [width,height] of [[320,568],[1440,900]]) {
    const mobile=width<600
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.goto(url+'input/')
    await page.locator('#file').setInputFiles('input/samples/evening-shift.json')
    await page.getByText('3F 交誼廳',{exact:true}).waitFor({state:'attached'})
    console.log(width,await page.locator('#note').boundingBox(),await page.locator('button[type=submit]').boundingBox())
    await page.screenshot({path:'output/baseline-'+width+'.png'})
    await page.close()
  }
})
