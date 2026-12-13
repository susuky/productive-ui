const run=require('./browser.cjs');
run(async (browser,url,old)=>{
  for(const [width,height] of [[390,844],[1280,840]]) {
    const page=await browser.newPage({viewport:{width,height}});
    await page.goto(old);
    await page.locator('#sample').click();
    await page.locator('tbody tr').first().waitFor();
    await page.screenshot({path:'output/baseline/'+width+'.png',fullPage:true});
    console.log(width,await page.evaluate(()=>({table:document.querySelector('table').scrollWidth, editor:document.querySelector('form').getBoundingClientRect().top})));
    await page.close();
  }
})
