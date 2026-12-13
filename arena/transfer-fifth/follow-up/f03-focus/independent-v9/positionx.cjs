const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write})=>{
 for(const mode of ['absolute','relative']){
  const e=await start(),{p,open,act,key,snapshot,shot}=e
  await open(mode==='absolute'?'A.svg':'A-relative.svg','poem')
  const snap=async(name,dl=false)=>{
   const s=await snapshot(mode+'-'+name)
   const t=s.tree.children.at(-1).children.find(n=>n.attrs.id===(mode==='single'?'sign':'poem'))
   write(mode,name,t.attrs.x,t.text,t.attrs.transform,t.screen,t.children.map(a=>[a.text,a.attrs.x,a.screen[0]]),s.history)
   await shot(mode+'-'+name)
   if(dl)write(mode,'save',name,await save(e,file(w+'-'+mode+'-'+name+'.svg')))
  }
  await act(mode==='single'?'#svgcontent #sign':'#svgcontent #poem tspan:first-child')
  await snap('select')
  await act('#selected_x input')
  if(mode==='stepped')await key('ArrowUp')
  else {await key('Control+a');await p.keyboard.insertText(mode==='single'?'79':'20')}
  await key('Enter');await p.waitForTimeout(550);await snap('down',true)
  await act('#tool_undo');await snap('undo',true)
  await act('#tool_redo');await snap('redo',true)
  await e.close()
 }
})
