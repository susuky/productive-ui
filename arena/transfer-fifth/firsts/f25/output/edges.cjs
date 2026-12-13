const {start,fs}=require('./common.cjs')
const assert=require('node:assert/strict')
start(async(browser,url)=>{
 const page=await browser.newPage()
 page.setDefaultTimeout(3000)
 await page.goto(url)
 const widths=[320,379,380,381,390,559,560,561,759,760,761,959,960,961,1100,1440]
 for(const width of widths){
  await page.setViewportSize({width,height:500})
  await page.reload()
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.locator('.part').first().click()
  assert(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth))
  await page.keyboard.press('Escape')
 }
 console.log('Main/editor widths',widths)
 const upload=async a=>{
  await page.locator('#files').click()
  await page.locator('#jsonFile').setInputFiles({name:'edge.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(a))})
  await page.waitForFunction(()=>!document.querySelector('dialog[open]'))
 }
 const fixture=JSON.parse(fs.readFileSync('input/cover.json'))
 for(const [l,u,status] of [[0,0,'Just touching'],[0,1,'May touch'],[-1,0,'Interference or touch'],[1,2,'Clearance'],[-2,-1,'Interference']]){
  await upload({id:'x',name:'Touch',dimensions:[{...fixture.dimensions[0],nominal:1,unit:'mm',lower:l/1000,upper:u/1000},{...fixture.dimensions[1],nominal:1000,unit:'µm',lower:0,upper:0}]})
  assert.equal(await page.locator('#result .badge').textContent(),status)
  assert.deepEqual(await page.locator('#result [data-value]').allTextContents(),[(l/1000).toFixed(3),'0.000',(u/1000).toFixed(3)])
 }
 console.log('Touch, possible touch, interference or touch, positive-only, negative-only deviations passed')
 await upload(fixture)
 await page.locator('[data-part=spacer]').click()
 await page.locator('#position').selectOption('0')
 await page.locator('#editForm [type=submit]').click()
 assert.equal(await page.locator('.part').first().getAttribute('data-part'),'spacer')
 await page.locator('#undo').click()
 assert.equal(await page.locator('.part').last().getAttribute('data-part'),'spacer')
 await page.locator('#rename').click()
 await page.locator('#assemblyName').fill('A different housing')
 await page.locator('#assemblyForm [type=submit]').click()
 await page.reload()
 assert.equal(await page.locator('#name').textContent(),'A different housing')
 await page.locator('#undo').click()
 assert.equal(await page.locator('#name').textContent(),fixture.name)
 console.log('Reorder, rename, reload, undo passed')
 for(const key of ['main','editor']){
 const a=JSON.parse(fs.readFileSync('output/auditC320-'+key+'.json')).axe
 console.log('Axe incomplete',key,a.incomplete.map(v=>v.nodes.map(n=>n.target)))
 }
})
