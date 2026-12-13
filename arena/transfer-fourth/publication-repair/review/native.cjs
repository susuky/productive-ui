const {base,launch,shot,save}=require('./visit.cjs')
const {size}=require('./actions.cjs')
const url=base+'candidates/transfer4-r12-corrected/index.html'
async function plan(p){return p.locator('.leaflet-container img.leaflet-image-layer').first().boundingBox()}
async function current(p){return p.evaluate(()=>document.activeElement?.id||document.activeElement?.className||document.activeElement?.tagName)}
async function native(visit,w){
 const log={w},m=w<500
 let p=await visit(url,w,size(w))
 try{
  await p.waitForLoadState("load")
  await p.locator('.leaflet-container img.leaflet-image-layer').first().waitFor()
  await p.waitForTimeout(400)
  log.before=await plan(p)
  const x=Math.floor(log.before.x+log.before.width*.45),y=Math.floor(log.before.y+log.before.height*.51)
  log.blank={x,y,target:await p.evaluate(({x,y})=>document.elementFromPoint(x,y).outerHTML.slice(0,180),{x,y})}
  await shot(p,'native-'+w+'-before')
  if(m){await p.touchscreen.tap(x,y);await p.waitForTimeout(70);await p.touchscreen.tap(x,y)}else await p.mouse.dblclick(x,y,{delay:50})
  await p.waitForTimeout(800)
  log.double=await plan(p)
  log.zoomed=log.double.width>log.before.width*1.25
  await shot(p,'native-'+w+'-double')
  const distance=m?52:92
  if(m){
   const cdp=await p.context().newCDPSession(p)
   const act=(type,sx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:sx,y}]})
   await act('touchStart',x)
   for(let i=1;i<=10;i++){await act('touchMove',x+Math.round(distance*i/10));await p.waitForTimeout(22)}
   await p.waitForTimeout(180);await act('touchEnd');await cdp.detach()
  }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+distance,y,{steps:12});await p.waitForTimeout(160);await p.mouse.up()}
  await p.waitForTimeout(600)
  log.drag=await plan(p)
  log.dragged=log.drag.x-log.double.x>20&&log.drag.width===log.double.width
  await shot(p,'native-'+w+'-drag')
  log.tab=[await current(p)]
  for(let i=0;i<18&&log.tab.at(-1)!=='map';i++){await p.keyboard.press('Tab');log.tab.push(await current(p))}
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(500)
  log.arrow=await plan(p)
  log.panned=log.drag.x-log.arrow.x>10
  await p.keyboard.press('=')
  await p.waitForTimeout(600)
  log.plus=await plan(p)
  log.keyZoom=log.plus.width>log.arrow.width*1.25
  await shot(p,'native-'+w+'-key')
 }catch(e){log.error=String(e)}finally{console.log(JSON.stringify(log));save('native-'+w+'.json',log);await p.context().close()}
}
launch(async visit=>{for(const w of [1440,320])await native(visit,w)})
