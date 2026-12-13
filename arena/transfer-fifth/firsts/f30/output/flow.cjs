const fs = require('node:fs/promises')
const assert = require('node:assert/strict')
module.exports = async (open,width, height, label='')=>{
  const p = await open(width,height)
  const touch=width<600
  const act = async selector=>{
    const locator=typeof selector==='string'?p.locator(selector):selector
    await locator[touch?'tap':'click']()
    await p.waitForTimeout(75)
  }
  const shot=async name=>p.screenshot({path:'output/'+width+label+'-'+name+'.jpg',quality:85})
  const stats=async()=>p.evaluate(()=>{
    const api=window.svgEditor.svgCanvas
    const colors=['mainsail','jib','hull','sun'].map(id=>document.getElementById(id)?.getAttribute('fill'))
    return {colors, selected:api.getSelectedElements().filter(Boolean).map(e=>e.id), mode:api.getMode(), undo:api.undoMgr.getUndoStackSize(),redo:api.undoMgr.getRedoStackSize(), scroll:[document.body.scrollWidth,document.body.scrollHeight]}
  })
  const load=async(file='input/samples/harbor.svg')=>{
    await act('#main_button')
    await shot('menu')
    const [choose]=await Promise.all([p.waitForEvent('filechooser'),act('#tool_open')])
    await choose.setFiles(file)
    await p.waitForSelector('#mainsail')
    await p.waitForTimeout(210)
  }
  const shape=async (name,shift=false)=>{
    const point = await p.locator('#'+name).evaluate(node=>{
      const b=node.getBBox()
      return new DOMPoint(b.x+b.width*(node.id==='mainsail'?.74:.35),b.y+b.height*.67).matrixTransform(node.getScreenCTM()).toJSON()
    })
    if (touch) await p.touchscreen.tap(point.x,point.y)
    else{
      if (shift) await p.keyboard.down('Shift')
      await p.mouse.click(point.x,point.y)
      if (shift) await p.keyboard.up('Shift')
    }
    await p.waitForTimeout(110)
  }
  if(await p.locator('#storage_ok').isVisible()) {
    await shot('storage')
    await act('#storage_ok')
    await p.waitForTimeout(230)
  }
  return { p, act, shot, stats, load, shape, touch }
}
