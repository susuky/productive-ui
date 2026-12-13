const {deepStrictEqual:eq,ok}=require('node:assert'),fs=require('fs');
require('./testbase.cjs')(async(browser,url)=>{
 const context=await browser.newContext({viewport:{width:320,height:528},hasTouch:true,isMobile:true});
 const p=await context.newPage();
 p.setDefaultTimeout(2000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const tap=s=>p.locator(s).tap();
 await p.goto(url);
 await tap('#add');
 await tap('#add');eq(await p.isVisible('#pick'),false);
 await tap('#add');
 const target=await p.evaluate(()=>{
   const point=venueMap.latLngToContainerPoint([300,450]),r=document.querySelector('#map').getBoundingClientRect();
   return [r.left+point.x,r.top+point.y];
 });
 await p.touchscreen.tap(...target);
 eq(await p.isVisible('#editor'),true);
 await p.locator('#name').fill('入口');await p.locator('#x').fill('300.25');
 await p.locator('#y').fill('333.5');
 await p.evaluate(()=>{
   window.original=Storage.prototype.setItem;
   Storage.prototype.setItem=()=>{throw Error('quota')};
 });
 await tap('#save');
 eq(await p.isVisible('#storage.failure'),true);
 await p.evaluate(()=>Storage.prototype.setItem=window.original);
 await tap('#storage button');eq(await p.isVisible('#storage.failure'),false);
 await p.reload();eq(await p.locator('.name').textContent(),'入口');
 console.log('320 touch add, cancel, position, forced storage failure, retry and reload passed');
 await tap('#add');await tap('#here');await p.locator('#name').fill('入口');
 await p.locator('#x').fill('300.25');await p.locator('#y').fill('333.5');
 await tap('#save');
 const marks=await p.locator('.point-marker').all();
 eq(marks.length,2);
 for(const mark of marks){
   const id=await mark.getAttribute('data-id');
   const r=await mark.boundingBox();
   await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
   eq(await p.locator('.selected').getAttribute('data-id'),id);
   const edit=await p.locator('.edit').boundingBox();
   ok(edit.y>0 && edit.y+edit.height<529);
   await p.touchscreen.tap(edit.x+edit.width/2,edit.y+edit.height/2);
   eq(await p.locator('#editor').isVisible(),true);
   await p.keyboard.press('Escape');
   eq(await p.evaluate(()=>document.activeElement.className),'edit');
 }
 console.log('identical locations and names: both marker centers selected their own point; first touch opened editor, Escape returned focus');
 await p.locator('.leaflet-control-layers label').nth(1).tap();
 await p.locator('#map').focus();await p.keyboard.press('ArrowLeft');await p.waitForTimeout(450);
 const readView=()=>p.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom(),document.querySelector('.leaflet-image-layer').src]);
 const before=await readView();await p.reload();eq(await readView(),before);
 await p.locator('#home').tap();eq(await p.evaluate(()=>venueMap.getCenter()),{lat:300,lng:450});
 await tap('#export');await p.keyboard.press('Escape');
 eq(await p.evaluate(()=>document.activeElement.id),'export');
 eq(errors,[]);
 console.log('panned fractional zoom + layer persisted, Home centered, export Escape restored focus, no page errors');
})
