const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 for(const mode of ['immediate','pause']){
  const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
  await open('A.svg','box')
  await act('#tool_text')
  const xy=await p.locator('#svgcontent #box').boundingBox()
  const point=[xy.x+80,xy.y+70]
  if(mobile)await p.touchscreen.tap(...point);else await p.mouse.click(...point)
  if(mode==='pause')await p.waitForTimeout(350)
  const snap=async tag=>{
   const s=await snapshot(mode+'-'+tag)
   write(mode,tag,s.tree.children.at(-1).children.filter(a=>a.type==='text').map(a=>a.text),s.history,s.focus[0].slice(0,5))
   await shot(mode+'-'+tag)
  }
  await p.keyboard.type('Pine',{delay:4});await p.waitForTimeout(650)
  await snap('typed')
  await act('#tool_undo');await snap('undo');await save(e,file(w+'-'+mode+'-undo.svg'))
  await act('#tool_redo');await snap('redo');await save(e,file(w+'-'+mode+'-redo.svg'))
  await e.close()
 }
})
