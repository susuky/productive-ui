require('./run.cjs')(async ({open,assert})=>{
  const page=await open(390,844);
  for(const width of [320,359,370,371,375,390,412,430,600,720,721,768,885,900,901,975,976,1024,1280,1440]) {
    const height=width<371?568:width<390?667:width<721?844:800;
    await page.setViewportSize({width,height});
    const checks=await page.evaluate(()=>{
      const over=Array.from(document.querySelectorAll('header,.page-bar,.board,.foot,.properties')).filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.tagName);
      return {over,h:document.documentElement.scrollHeight-innerHeight,w:document.documentElement.scrollWidth-innerWidth};
    });
    if(checks.over.length || checks.h || checks.w) console.log('overflow',width,checks);
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#list button').nth(1).focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#date').inputValue(),'2027-03-21');
  assert.equal(await page.locator('#list button:focus').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Control+s');
  await page.reload();
  await page.waitForSelector('#list button');
  assert.equal(await page.locator('#date').inputValue(),'2027-03-21');
  console.log('PASS keyboard focus, Ctrl+S selection restored, 20 viewport measurements completed');
});
