require('./lab.cjs')(async open=>{
 for(const w of [1440,320,390]) {
 const {page,ctx,act,shot,dims,state,phone}=await open(w,false)
 console.log(w,dims,await state())
 await shot('first')
 try{
 if(!phone){
  for(const k of ['Tab','Enter','ArrowDown','ArrowRight']) await page.keyboard.press(k)
 }else{
  await act('#main_menu_0_0');await act('#main_menu_1_2')
 }
 await shot('first-open')
 const [file]=await Promise.all([page.waitForEvent('filechooser'),phone?act('#main_menu_2_0'):page.keyboard.press('Enter')])
 await file.setFiles('input/fixtures/harbor-draft.json')
 await page.waitForTimeout(400)
 console.log('opened',await state())
 if(!phone) {
  const box=await page.locator('#canvas_minipaint').boundingBox()
  await page.mouse.move(box.x+20,box.y+55);await page.mouse.down();await page.mouse.move(box.x+220,box.y+55,{steps:12});await page.mouse.up()
  console.log('drawn',await state())
 }
 await shot('first-edit')
 await act('#main_menu_0_0');await act('#main_menu_1_5')
 await page.waitForTimeout(300)
 await shot('first-export')
 console.log(await page.locator('#popups').innerText())
 }catch(e){console.log(e.message); await shot('first-error')}
 await ctx.close()
 }
})
