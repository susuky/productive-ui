page.on('console',m=>console.log(m.type(),m.text()));
await page.waitForTimeout(600);
console.log(await page.locator('body').innerText());
await page.screenshot({path:'output/wide.png'});
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await p.goto(url);await p.waitForTimeout(600);await p.screenshot({path:'output/slim.png'});
