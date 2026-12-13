const {check,grab} = require('./helper.cjs')
check(async pageFor=>{
  for (const width of [1376, 390, 320, 768]) {
    const page = await pageFor(width,width===320?568:844)
    await grab(page, 'sample-'+width)
    if (width === 1376 || width === 320) {
      await page.locator('.bar.High').click()
      await grab(page, 'high-'+width)
      await page.locator('#end').click()
      await grab(page, 'edit-'+width)
      await page.locator('#cancel').click()
      await page.locator('#meter').selectOption('G1')
      await grab(page, 'studio-'+width)
    }
    await page.close()
  }
})

