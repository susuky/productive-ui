require('./browser.cjs')(async(create,root)=>{
 for(const [width,height] of [[1350,762],[320,480],[390,690]]){
 const page=await create(width,height,width<600);await page.goto(root+'site/')
 const capture=async key=>page.screenshot({path:'output/'+(process.argv[2]||'p1')+'-'+width+'-'+key+'.png'})
 await capture('initial')
 await page.locator('#toggle').click()
 await page.locator('#note').fill('東區暫留 2 本，週五再確認。')
 if(width<600)await page.locator('#show').click()
 await page.locator('#matches button').first().click()
 await page.locator('#toggle').click()
 await page.locator('#note').fill('西區請補 4 本。')
 await page.locator('#note').blur()
 await capture('active')
 console.log(width,await page.evaluate(()=>[editor.getMode(),document.getElementById('path').textContent,document.querySelector('.here')?.getBoundingClientRect()?.toJSON(),document.body.scrollWidth]))
 if(width<600){await page.locator('#show').click();await capture('drawer')}
 }
})
