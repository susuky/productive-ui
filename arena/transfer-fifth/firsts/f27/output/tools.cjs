const run=require('./browser.cjs'),assert=require('node:assert/strict')
const prefix=process.argv[2]||'tools'; let fails=0
run(async ctx=>{
 const {page,width,tap,grab,context}=ctx
 const act=s=>tap('#palette '+s)
 const info=()=>page.evaluate(()=>({mode:window.svgEditor.svgCanvas.getMode(),history:window.svgEditor.svgCanvas.undoMgr.getUndoStackSize(),shapes:[...document.querySelectorAll('#svgcontent rect')].map(e=>[e.id,e.getAttribute('width'),e.getAttribute('height'),e.getAttribute('fill'),e.getAttribute('stroke')])}))
 try{
 await tap('#storage_ok'); await page.waitForTimeout(250)
 await tap('#tools_rect .button-icon')
 console.log(width,'rect',await info())
 const a=await page.locator('#workarea').boundingBox()
 const from={x:Math.round(a.x+a.width/2)-50,y:Math.round(a.y+a.height/2)-30}
 const to={x:from.x+100,y:from.y+60}
 if(width<700){
  const cdp=await context.newCDPSession(page)
  const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  await send('touchStart',[from]);await send('touchMove',[to]);await send('touchEnd',[])
 }else{
  await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:4});await page.mouse.up()
 }
 await page.waitForTimeout(160);await grab(prefix+'-rect')
 const created=await info();console.log(width,'drawn',created);assert.equal(created.shapes.length,1)
 assert.equal(Number(created.shapes[0][1]),100)
 await tap('#tool_select')
 if(width<700)await page.touchscreen.tap(from.x+40,from.y+30)
 else await page.mouse.click(from.x+40,from.y+30)
 await act('#toggle');await act('#grid [data-rgb="#0000ff"]')
 const blue=await info();console.log(width,'blue',blue)
 assert.equal(blue.shapes[0][3],'#0000ff')
 await tap('#tool_undo');assert.deepEqual((await info()).shapes,created.shapes)
 await tap('#tool_redo');assert.deepEqual((await info()).shapes,blue.shapes)
 await grab(prefix+'-redo')
 if(width>700){
  await page.mouse.click(from.x+40,from.y+30)
  await page.locator('#palette #strip [data-rgb="#7f00ff"]').click({modifiers:['Shift']})
  assert.equal((await info()).shapes[0][4],'#7f00ff')
  assert.equal((await info()).shapes[0][3],'#0000ff')
  await act('#strip [data-rgb="none"]');assert.equal((await info()).shapes[0][3],'none')
 }
 await tap('#main_button #popupToggle')
 const [file]=await Promise.all([page.waitForEvent('download'),tap('#tool_save_as')])
 await file.saveAs('output/'+prefix+'-rect-'+width+'.svg')
 console.log('PASS draw, standard palette, undo, redo, save as',width)
 }catch(e){console.log('FAIL',width,e);await grab(prefix+'-failure');fails++}
}).then(()=>{process.exitCode=fails?1:0})
