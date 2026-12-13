import {browser,startup} from './common.mjs'
import assert from 'node:assert/strict'
try {
 const {p,context,act,open,snap}=await startup(320,480,true)
 await open()
 await act('#tools_rect')
 console.log('active mode',await p.evaluate(()=>svgEditor.svgCanvas.getMode()))
 const c=await context.newCDPSession(p)
 for(const [type,x,y] of [['touchStart',93,187],['touchMove',110,192],['touchMove',122,224],['touchEnd',0,0]]){
   await c.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
 }
 await snap('touch-draw')
 assert.equal(await p.locator("#svgcontent rect").count(),2)
 console.log('mobile touch drawing PASS')
 await act('#tool_select')
 await act('#palettes_toggle')
 await act('#palette_new')
 await p.locator('#palette_name').fill('雲朵 / Seascape')
 await p.getByLabel('HEX color 1').fill('#5060dd')
 for(const w of [390,700,701,1080,1081,320]) {
  await p.setViewportSize({width:w,height:480})
  await p.waitForTimeout(40)
  assert.equal(await p.locator('#palette_name').inputValue(),'雲朵 / Seascape')
  assert.equal(await p.getByLabel('HEX color 1').inputValue(),'#5060dd')
  const box=await p.locator('#palette_save').boundingBox()
  console.log(w,box)
  assert.ok(box.x>=0 && box.x+box.width<=w && box.y+box.height<=480)
 }
 const b=await p.locator('#palette_save').boundingBox()
 await p.touchscreen.tap(b.x+4,b.y+b.height/2)
 assert.equal(await p.locator('#palette_choice').inputValue(),'雲朵 / Seascape')
 console.log('resize and tap near edge PASS')
 await context.close()
} finally {await browser.close()}
