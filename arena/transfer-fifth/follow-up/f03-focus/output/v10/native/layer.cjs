const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
 await open('A.svg','box')
 await act('se-text#sidepanel_handle');await p.waitForTimeout(380)
 const snap=async (k,dl=true)=>{
  const s=await snapshot(k)
  write(k,s.history,s.tree.children.map(n=>[n.attrs.id,n.children[0].text]),await p.locator('#layerlist').innerText())
  await shot(k)
  if(dl)write('save',k,await save(e,file(w+'-'+k+'.svg')))
 }
 await snap('original',false);await act('#layer_down');await p.waitForTimeout(175);await snap('down')
 await act('#tool_undo');await snap('undo')
 await act('#tool_redo');await snap('redo')
})
