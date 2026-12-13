const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 for(const mode of ['old','new']){
  const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
  await open('A.svg','box');await act('#tool_text')
  if(mode==='old'){await act('#svgcontent #sign');await key('End')}
  else {
   const xy=await p.locator('#svgcontent #box').boundingBox()
   const point=[xy.x+80,xy.y+70]
   if(mobile)await p.touchscreen.tap(...point);else await p.mouse.click(...point)
  }
  const snap=async tag=>{
   await settle()
   const s=await snapshot(mode+'-'+tag)
   write(mode,tag,s.tree.children.at(-1).children.filter(a=>a.type==='text').map(a=>a.text),s.history)
  }
  await p.keyboard.type('Pine',{delay:4});await snap('typed')
  await key('ArrowLeft');await key('ArrowLeft');await p.keyboard.type('z');await snap('mid')
  await act('#tool_undo');await snap('undo');await shot(mode+'-undo')
  await act('#tool_redo');await snap('redo');await shot(mode+'-redo')
  await save(e,file(w+'-'+mode+'-redo.svg'));await e.close()
 }
})
