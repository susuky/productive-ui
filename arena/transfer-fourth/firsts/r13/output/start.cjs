require('./serve.cjs')('input/app',async(b,url)=>{
const p=await b.newPage({viewport:{width:1280,height:780}});await p.goto(url);
await p.screenshot({path:'output/original.jpg',quality:70});
await p.locator('#map').click({position:{x:604,y:308}});console.log(await p.locator('#position').innerText());
await p.locator('.leaflet-control-zoom-in').click();await p.waitForTimeout(300);await p.keyboard.press('ArrowRight');
await p.locator('label').filter({hasText:'分區圖'}).click();await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom(),document.querySelector('.leaflet-image-layer').src]));
await p.locator('#home').click();await p.waitForTimeout(300);console.log(await p.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom()]));
});
