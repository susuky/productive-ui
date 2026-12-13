const run=require('./browser.cjs');
run(async (browser,url)=>{
  const sizes=[[390,844],[1280,840],[320,568],[820,940],[920,700],[1132,840]];
  for (const [width,height] of sizes) {
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<850,isMobile:width<850,locale:'zh-TW'});
    page.setDefaultTimeout(4000);
    page.on('pageerror',err=>console.error(err));
    page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text())});
    await page.goto(url);
    const shot=async name=>{
      await page.waitForTimeout(200);
      const metrics=await page.evaluate(()=>({
        w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,overflow:[...document.querySelectorAll('main *,dialog[open] *')].filter(x=>x.clientWidth && x.scrollWidth > x.clientWidth+2 && x.tagName!=='INPUT').map(x=>x.id||x.className),
        rows:document.querySelectorAll('.guest').length
      }));
      console.log(width,name,metrics);
      await page.screenshot({path:'output/'+width+'-'+name+'.png'});
    };
    if([390,1280].includes(width))await shot('start');
    await page.click('#sample');
    await page.waitForSelector('.guest');
    await shot('list');
    if (width===390 || width===320) {
      await page.getByRole('button',{name:/開啟 李佳怡 C111/}).click();
      await shot('edit');
      await page.locator('#notes').focus();
      await page.setViewportSize({width,height:385});
      await shot('typing');
      await page.locator('#cancel').click();
      await page.setViewportSize({width,height});
      await page.locator('#transfer').click();
      await shot('files');
    }
    await page.close();
  }
})
