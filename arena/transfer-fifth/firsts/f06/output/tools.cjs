const run=require('./harness.cjs')
const assert=require('node:assert/strict')
const nav=page=>page.evaluate(()=>{
  let e=document.activeElement
  const path=[e.id||e.nodeName]
  while(e.shadowRoot?.activeElement) {e=e.shadowRoot.activeElement;path.push(e.id||e.nodeName)}
  return [path.join('>'),window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(x=>x.id)]
})
run(async open=>{
  let passed=true
  for(const [w,h] of [[1280,800],[320,480],[390,640]]) {
    const page=await open(w,h)
    const phone=w<700
    const act=page.action
    const press=key=>page.keyboard.press(key)
    try{
      await page.load()
      await act('#sun')
      const mode=()=>page.evaluate(()=>window.svgEditor.svgCanvas.getMode())
      const stack=()=>page.evaluate(()=>[window.svgEditor.svgCanvas.undoMgr.getUndoStackSize(),window.svgEditor.svgCanvas.undoMgr.getRedoStackSize()])
      console.log(w,'sun select',await nav(page),await stack())
      if(!phone) {
        const seen=[]
        for(let i=0;i<34;i++){
          const [where,sel]=await nav(page)
          seen.push(where+'('+sel+')')
          if(where==='palette>launcher')break
          await press('Tab')
        }
        console.log('TAB',seen)
        await act('#sun')
        await page.locator('#js-se-palette [data-rgb="#FF0000"]').click({modifiers:['Shift']})
        console.log('Shift stroke',await page.locator('#sun').getAttribute('stroke'),await page.locator('#sun').getAttribute('fill'),await stack())
        await press('Control+z')
        console.log('control undo',await stack())
      }
      await act('#tools_rect')
      console.log('rect mode',await mode())
      const start=await page.locator('#sky').boundingBox()
      const x=start.x+30,y=start.y+15
      if(phone){
        const cdp=await page.context().newCDPSession(page)
        const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
        await touch('touchStart',x,y)
        for(let i=1;i<=10;i++)await touch('touchMove',x+i*4,y+i*3)
        await touch('touchEnd')
      } else {
        await page.mouse.move(x,y);await page.mouse.down()
        await page.mouse.move(x+40,y+30,{steps:8})
        await page.mouse.up()
      }
      await page.waitForTimeout(170)
      await page.shot('drawing')
      const drawn=page.locator('#svgcontent rect:not(#sky)')
      console.log('drawn',await drawn.count(),await mode(),await stack(),await nav(page))
      assert.equal(await drawn.count(),1)
      await act('#tool_select')
      await act('#sun')
      await act('#launcher')
      await act('#colors [data-rgb="#0000FF"]')
      console.log('sun fill',await page.locator('#sun').getAttribute('fill'),await stack())
      assert.equal((await page.locator('#sun').getAttribute('fill')).toUpperCase(),'#0000FF')
      await act('#tool_undo')
      assert.equal((await page.locator('#sun').getAttribute('fill')).toUpperCase(),'#F19A58')
      assert.equal(await drawn.count(),1)
      await act('#tool_undo')
      assert.equal(await drawn.count(),0)
      await act('#tool_redo')
      assert.equal(await drawn.count(),1)
      await act('#tool_redo')
      assert.equal((await page.locator('#sun').getAttribute('fill')).toUpperCase(),'#0000FF')
      let downloads=0
      page.on('download',()=>{downloads++})
      await act('#main_button');await act('#tool_save_as')
      await page.waitForTimeout(350)
      console.log('Save As downloads',downloads)
      assert.equal(downloads,1)
    }catch(e){console.log('ERROR',w,e.stack.slice(0,1100));passed=false;await page.shot('toolfailure')}
    await page.close()
  }
  if(!passed)process.exitCode=1
})
