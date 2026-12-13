const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
 await open('A.svg','poem')
 await act('#tool_text');await act('#svgcontent #poem tspan:first-child');await p.waitForTimeout(320)
 const snap=async k=>{
  const s=await snapshot(k)
  write(k,s.selected,s.focus[0].slice(0,5),s.history,s.tree.children.at(-1).children.filter(n=>n.type==='text').map(n=>[n.attrs.id,n.text,n.children.map(t=>[t.text,t.attrs.x,t.attrs.y])]))
  await shot(k)
  return s
 }
 const v=await snap('start')
 if(!v.selected.includes('poem')||v.focus[0][1]!=='text')return
 await key('End');await p.keyboard.type('z');await p.waitForTimeout(200)
 await snap('written');await act('#tool_undo');await snap('undo');await save(e,file(w+'-undo.svg'))
 await act('#tool_redo');await snap('redo');await save(e,file(w+'-redo.svg'))
})
