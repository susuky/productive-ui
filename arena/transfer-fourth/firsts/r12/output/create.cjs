const assert=require('node:assert/strict');
require('./browser.cjs')(async page=>{
 for(const [w,h,t] of [[1280,720,false],[320,480,true],[390,570,true]]) {
  const p=await page(w,h,'site/',t);
  const act=async id=>t?p.locator('#'+id).tap():p.locator('#'+id).click();
  const tap=async(x,y)=>t?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('map-rounds/')))).round);
  const pos=await p.locator('#map').boundingBox();const x=Math.round(pos.x+pos.width*.45),y=Math.round(pos.y+pos.height*.51);
  await p.evaluate(()=>{venueMap.once("click",e=>window.exactClicked=e.latlng)});
  await tap(x,y); const expected=await p.evaluate(()=>window.exactClicked); assert(await p.locator('#position').isVisible());
  console.log('coordinate',w,await p.locator('#position').innerText());
  await p.screenshot({path:'output/'+w+'-place.png'});
  await act('here');await p.locator('#name').fill('入口');await p.locator('#note').fill('甲,乙\n戶外 "看板" 🌿');
  const origSet=await p.evaluate(()=>{window.saved=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('test quota')}});
  await act('save');assert(await p.locator('#formError').isVisible());
  assert.equal(await p.locator('#name').inputValue(),'入口');
  await p.evaluate(()=>Storage.prototype.setItem=window.saved);
  await act('save');assert.equal((await read()).points.length,1);
  const first=(await read()).points[0];assert.equal(first.x,expected.lng);assert.equal(first.y,expected.lat);
  await p.reload();assert.deepEqual((await read()).points[0],first);
  await act('add');await p.screenshot({path:'output/'+w+'-pick.png'});
  const pos2=await p.locator('#map').boundingBox();
  await tap(Math.round(pos2.x+pos2.width*.72),Math.round(pos2.y+pos2.height*.51));assert(await p.locator('#editor').isVisible());
  await p.locator('#name').fill('入口');await p.locator('#x').fill('35.000125');await p.locator('#y').fill('398.070625');await act('done');await act('save');
  const data=await read();assert.equal(data.points.length,2);assert.deepEqual(data.points[0],first);
  assert.notEqual(data.points[1].id,first.id);assert.equal(data.points[1].x,35.000125);assert.equal(data.points[1].y,398.070625);assert(data.points[1].done);
  console.log('PASS',w,'map position → here + direct pick, exact decimals, duplicate names, storage failure/retry, immediate reload');
 }
 const p=await page(721,700);await p.locator('#file').setInputFiles('input/samples/round.json');
 await p.locator('.active .edit').click();
 const draft='手機備註\n左右移動視窗仍保留';
 await p.locator('#note').fill(draft);
 for(const width of [851,850,721,720,546,545,390,379,378,320,1280]) {
  await p.setViewportSize({width,height:560});await p.waitForTimeout(50);
  assert.equal(await p.locator('#note').inputValue(),draft);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 console.log('PASS active record and draft across breakpoints, no page x overflow');
});

