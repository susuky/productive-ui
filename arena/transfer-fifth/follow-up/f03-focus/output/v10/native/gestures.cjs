const {main,file}=require('./base.cjs')
const {swipe}=require('./swipe.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 if(!mobile)return
 for(const action of ['clone','delete','move_top']){
  const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
  await open('A.svg','box');await act('#svgcontent #box')
  const target='#tool_'+action
  const snap=async k=>{
   const s=await snapshot(action+'-'+k)
   write(action,k,s.history,s.selected,s.tree.children.at(-1).children.map(n=>n.attrs.id),await p.locator('#tools_top').evaluate(el=>el.scrollLeft),await p.locator(target).boundingBox())
   await shot(action+'-'+k)
  }
  const expose=async()=>{
   for(let i=0;i<5;i++){
    let b=await p.locator(target).boundingBox()
    if(!b)throw Error('lost '+target)
    let center=b.x+b.width/2
    if(center>=205&&center<=w-21)return center
    if(center>w-21)await swipe(p,w-12,21,-Math.min(w-128,center-235+15))
    else await swipe(p,206,21,Math.min(w-216,255-center+15))
   }
   throw Error('could not reach '+target)
  }
  await snap('original')
  const x=await expose();await snap('visible')
  write(action,'start',x,await p.evaluate(x=>document.elementFromPoint(x,21)?.id,x))
  await swipe(p,x,21,-84);await snap('swipe')
  const xpos=await expose();await p.touchscreen.tap(xpos,21);await settle();await snap('tap')
  await act('#tool_undo');await snap('undo')
  await act('#svgcontent #sun');await key('ArrowRight');await snap('other')
  write(action,'moved',await p.locator('#svgcontent #sun').getAttribute('cx'))
  await e.close()
 }
})
