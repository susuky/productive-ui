const {main,file,dump}=require('./base.cjs')
const {ime}=require('./swipe.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 for(const kind of ['old','new']){
  const e=await start()
  const {p,key,act,shot,snapshot,settle,open}=e
  await open('A.svg','box')
  const snap=async tag=>{
   const state=await snapshot(kind+'-'+tag)
   const texts=state.tree.children.flatMap(g=>g.children).filter(n=>n.type==='text').map(n=>[n.attrs.id,n.text,n.attrs.x,n.attrs.y])
   write(kind,tag,texts,state.focus,state.history,state.selected)
   return state
  }
  if(kind==='old'){
   if(mobile){await act('#svgcontent #sign');await act('#svgcontent #sign')}
   else await p.locator('#svgcontent #sign').dblclick()
   await settle()
   await key('End')
  }else{
   await act('#tool_text')
   const t=await p.locator('#svgcontent').boundingBox()
   const x=t.x+90*t.width/194,y=t.y+85*t.height/152
   if(mobile)await p.touchscreen.tap(x,y)
   else await p.mouse.click(x,y)
   await settle()
  }
  await snap('initial');await shot(kind+'-initial')
  await p.keyboard.type('Anchor',{delay:8});await snap('typed')
  await key('ArrowLeft');await key('ArrowLeft');await p.keyboard.type('XY',{delay:7})
  await snap('middle')
  await ime(p,'臺中');await snap('ime');await shot(kind+'-ime')
  await p.waitForTimeout(800);await snap('idle')
  await act('#tool_undo');await snap('undo')
  await act('#tool_redo');await snap('redo')
  await shot(kind+'-redo')
  write(kind,'saved',await save(e,file(w+'-'+kind+'-redo.svg')))
  await e.close()
 }
})
