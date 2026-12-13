require('./browser.cjs')(async (open,assert) => {
  for (const width of [1280,390,320,768,880]) {
    const page = await open(width,width===320 ? 568 : 875)
    console.log(width, await page.evaluate(()=>({
      rows:document.querySelectorAll('tbody tr').length,
      width:document.documentElement.scrollWidth,
      height:document.documentElement.scrollHeight,
      overflow:[...document.querySelectorAll('table *,header *')].filter(el=>el.scrollWidth>el.clientWidth+2 && el.clientWidth).map(el=>el.nodeName+'.'+el.className)
    })))
    await page.screenshot({path:'output/view'+width+'.jpg',quality:88,fullPage:true})
    await page.locator('tr.high button').first().click()
    await page.screenshot({path:'output/edit'+width+'.jpg',quality:82})
    await page.close()
  }
})
