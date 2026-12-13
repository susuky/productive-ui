require('./browser.cjs')(async page=>{
 const p=await page(1280,780,'input/app/');const check=()=>p.evaluate(()=>[venueMap.getZoom(),venueMap.getCenter(),document.querySelector('#position').value]);
 await p.mouse.click(650,355);console.log(await check());await p.screenshot({path:'output/before.png'});
 await p.keyboard.press('ArrowRight');await p.waitForTimeout(350);console.log(await check());
 await p.locator('.leaflet-control-zoom-in').click(); await p.waitForTimeout(350);console.log(await check());
 await p.getByText('分區圖').click();await p.locator('#home').click();await p.waitForTimeout(350);console.log(await check(),await p.locator('.leaflet-image-layer').getAttribute('src'));
});
