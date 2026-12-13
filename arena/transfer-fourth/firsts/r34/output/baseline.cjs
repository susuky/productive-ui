require('./testbase.cjs')(async(browser,url)=>{
for(let [width,height] of [[1366,800],[375,620]]){
const p=await browser.newPage({viewport:{width,height}});
await p.goto(url);
await p.mouse.click(width*.5,height*.5);
console.log(await p.locator('#position').textContent(),await p.evaluate(()=>venueMap.getZoom()));
await p.screenshot({path:'output/base'+width+'.jpg',quality:70});
await p.getByText('分區圖',{exact:true}).click();
await p.locator('#map').focus();
await p.keyboard.press('ArrowLeft');
await p.waitForTimeout(330);
await p.locator('#home').click();
await p.waitForTimeout(330);
console.log(await p.evaluate(()=>[venueMap.getCenter(),document.querySelector('.leaflet-image-layer').src]));
await p.close();
}
},'input/app')
