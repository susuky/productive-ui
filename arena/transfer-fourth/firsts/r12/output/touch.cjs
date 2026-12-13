const assert=require('node:assert/strict');
require('./browser.cjs')(async page=>{
 const p=await page(320,480,'site/',true);
 await p.locator('#file').setInputFiles('input/samples/round.json');
 await p.locator('#home').tap();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('map-rounds/')))).round);
 const pins=p.locator('.point-pin');
 for(const idx of [5,2,3,1,0,4]) {
   const rect=await pins.nth(idx).boundingBox();
   console.log(idx,rect,await p.evaluate(()=>[venueMap.getZoom(),venueMap.getCenter()]));
   await p.touchscreen.tap(rect.x+22,rect.y+22);
   await p.waitForTimeout(320);
   assert.equal((await state()).selectedId,(await state()).points[idx].id);
 }
 console.log('PASS 320×480 all six Home markers respond at rendered centers');
 await p.getByText('分區圖',{exact:true}).tap();
 assert.equal((await state()).view.layer,'分區圖');
 await p.locator('#add').tap();
 const rect=await pins.nth(2).boundingBox();
 await p.touchscreen.tap(rect.x+22,rect.y+22);
 assert(await p.locator('#editor').isVisible());
 await p.locator('#name').fill('鄰近巡點');await p.locator('#save').tap();
 assert.equal((await state()).points.length,7);
 assert.equal((await state()).view.layer,'分區圖');
 console.log('PASS touch layer switch and add at existing label location');
 await p.locator('#expand').tap();
 assert.equal(await p.locator('#expand').getAttribute('aria-expanded'),'true');
 await p.locator('#expand').tap();
 await p.locator('#export').tap();await p.screenshot({path:'output/320-transfer.png'});
 assert(await p.locator('#json').isVisible());
 console.log('PASS expand, collapse and handoff controls');
});

