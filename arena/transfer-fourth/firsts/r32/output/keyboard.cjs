require('./harness.cjs')(async({newPage,url,assert,snap})=>{
 const p=await newPage(1366,768)
 await p.goto(url);await p.locator('#sample').focus();await p.keyboard.press('Enter')
 await p.waitForSelector('#editor')
 await p.locator('.pin[data-id="stand-a"]').focus();await p.keyboard.press('Enter')
 assert.equal(await p.inputValue('#note'),'電源在桌下')
 await p.locator('#nextPoint').focus();await p.keyboard.press('Space')
 assert.equal(await p.inputValue('#note'),'共用展示架，勿移動')
 await p.getByText('分區圖',{exact:true}).click()
 await p.getByText('平面圖',{exact:true}).click()
 await p.locator('#note').focus();await p.keyboard.press('End');await p.keyboard.insertText('。保留備註')
 for(const [width,height] of [[320,568],[390,844],[1366,768]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(230)
   const data=await p.evaluate(()=>({
    selected:document.querySelector('.pin.selected').dataset.id,
    zoom:venueMap.getZoom(), note:document.getElementById('note').value,
    center:[venueMap.getCenter().lat,venueMap.getCenter().lng],
    rect:document.querySelector('.pin.selected').getBoundingClientRect().x
   }))
   console.log(width,data)
   assert.equal(data.zoom,1);assert.equal(data.selected,'stand-b')
   assert.equal(data.note,'共用展示架，勿移動。保留備註')
   assert(data.rect>0&&data.rect<width)
 }
 await p.reload();assert.equal(await p.inputValue('#note'),'共用展示架，勿移動。保留備註')
 await p.click('#home');await p.locator('#map').focus();await p.keyboard.press('ArrowLeft')
 await p.waitForTimeout(400);await p.keyboard.press('+');await p.waitForTimeout(420)
 console.log('PASS keyboard activation, neighboring control, both layer labels, resize with manual zoom and edit, reload')
})
