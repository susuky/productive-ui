const {main,file,dump}=require('./base.cjs')
const {swipe}=require('./swipe.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle,controls}=e
 await open('A.svg','box')
 const snap=async(k,download=false,ctl=false)=>{
  const s=await snapshot(k)
  write(k,s.selected,s.history,s.tree.children.at(-1).children.filter(a=>a.attrs.id?.startsWith('svg_')||a.attrs.id==='box'||a.attrs.id==='sun').map(n=>[n.type,n.attrs,n.children.map(c=>c.attrs.id)]))
  await shot(k)
  if(ctl)dump(w+'-'+k+'-controls',(await controls()).filter(a=>a[1].includes('tool')||a[1].includes('rect')||a[1].includes('layer')||a[1].includes('group')))
  if(download)write('save',k,await save(e,file(w+'-'+k+'.svg')))
 }
 const draw=async(x,y,dx,dy)=>{
  const pos=await p.locator('#svgcontent #box').boundingBox()
  x+=pos.x-14;y+=pos.y-11
  if(mobile)await swipe(p,x,y,dx,dy,500)
  else {await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:16});await p.mouse.up()}
  await p.waitForTimeout(270);await settle()
 }
 await act('#tools_rect');await draw(115,81,46,24)
 await snap('rect',false,true)
 await act('#tool_line');await draw(114,121,50,11)
 await snap('line',true)
 await act('#tool_undo');await snap('unline')
 await act('#tool_redo');await snap('reline',true)
 await act('#tool_select');await act('#svgcontent #box')
 await snap('box',false,true)
 const set=async(id,txt)=>{
  await act('#'+id+' input');await key('Control+a');await p.keyboard.insertText(txt)
  await key('Enter');await p.waitForTimeout(360)
 }
 await set('rect_width','69');await snap('width',true)
 await act('#tool_undo');await snap('unwidth')
 await act('#tool_redo');await snap('rewidth')
 await act('#svgcontent #box');await set('angle','18');await snap('rotate',true)
 await act('#tool_undo');await snap('unrotate')
 await act('#tool_redo');await snap('rerotate',true)
 await act('#palette-toggle');await act('#palette-multi')
 await act('#svgcontent #box');await act('#svgcontent #sun');await snap('pair',false,true)
 await act('#tool_group_elements');await snap('grouped',true,true)
 await act('#tool_undo');await snap('ungrouped')
 await act('#tool_redo');await snap('regrouped',true)
})
