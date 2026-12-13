require('./session.cjs')(async (browser,url)=>{
 let page=await browser.newPage({viewport:{width:1280,height:760}});
 page.setDefaultTimeout(2200)
 page.on('pageerror',e=>console.log(e.message,e.stack)); page.on('console',m=>console.log(m.type(),m.text()));
 await page.goto(url+'site/index.html');await page.waitForTimeout(180)
 console.log(await page.evaluate(()=>[typeof editor,document.querySelector('#items')?.innerText,editor?.node?.findNodeByPath(initialPath)?.expandPathToNode.toString()]))
 await page.screenshot({path:'output/first.png'});
 await page.locator('#toggle').click();await page.fill('#note','東區週末先多備兩本。')
 await page.locator('#related').click();await page.locator('#items .item').last().click()
 await page.locator('#toggle').click();await page.fill('#note','週五先留兩本給活動中心。')
 await page.waitForTimeout(160)
 for(const [width,height] of [[1280,760],[390,844],[320,568],[320,480]]) {
  await page.setViewportSize({width,height});await page.waitForTimeout(120);
  console.log(width,height,await page.evaluate(()=>[document.getElementById('current').innerText,document.querySelector('tr[data-active]')?.getBoundingClientRect(),document.documentElement.scrollWidth]))
  await page.screenshot({path:'output/smoke-'+width+'-'+height+'.png'})
 }
 await page.locator('#show-list').click()
 await page.screenshot({path:'output/mobile-list.png'})
})
