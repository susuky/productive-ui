const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write})=>{
 for(const mode of ['absolute','single','stepped']){
  const e=await start(),{p,open,act,key,snapshot,shot}=e
  await open('A.svg','poem')
  const snap=async(name,dl=false)=>{
   const s=await snapshot(mode+'-'+name)
   const t=s.tree.children.at(-1).children.find(n=>n.attrs.id===(mode==='single'?'sign':'poem'))
   write(mode,name,t.attrs.y,t.text,t.attrs.transform,t.screen,t.children.map(a=>[a.text,a.attrs.y,a.screen[1]]),s.history)
   await shot(mode+'-'+name)
   if(dl)write(mode,'save',name,await save(e,file(w+'-'+mode+'-'+name+'.svg')))
  }
  await act(mode==='single'?'#svgcontent #sign':'#svgcontent #poem tspan:first-child')
  await snap('select')
  await act('#selected_y input')
  if(mode==='stepped')await key('ArrowUp')
  else {await key('Control+a');await p.keyboard.insertText(mode==='single'?'79':'106')}
  await key('Enter');await p.waitForTimeout(550);await snap('down',true)
  await act('#tool_undo');await snap('undo',true)
  await act('#tool_redo');await snap('redo',true)
  await e.close()
 }
})
