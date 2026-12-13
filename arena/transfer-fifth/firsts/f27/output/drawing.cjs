async function open({page,tap},file='input/samples/harbor.svg'){
 if(await page.locator('#storage_ok').isVisible()){ await tap('#storage_ok');await page.waitForTimeout(380)}
 await tap('#main_button #popupToggle')
 const [picker]=await Promise.all([page.waitForEvent('filechooser'),tap('#tool_open')])
 await picker.setFiles(file)
 await page.locator('#svgcontent #mainsail').waitFor({state:'attached'});await page.waitForTimeout(160)
}
async function select({page,width},x=76,y=77,shift=false){
 const b=await page.locator('#svgcontent #sky').boundingBox()
 x=b.x+(x-3)*b.width/204;y=b.y+(y-3)*b.height/154
 if(width<700)await page.touchscreen.tap(x,y)
 else {if(shift)await page.keyboard.down('Shift');await page.mouse.click(x,y);if(shift)await page.keyboard.up('Shift')}
 await page.waitForTimeout(50)
}
module.exports={open,select}
