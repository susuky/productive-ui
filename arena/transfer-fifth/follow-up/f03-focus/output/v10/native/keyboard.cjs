const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
 await open('A.svg','box')
 const snap=async k=>{
  const s=await snapshot(k)
  write(k,s.selected,s.history,s.focus.map(a=>a[1]),s.tree.children.at(-1).children.filter(a=>a.attrs.id).map(n=>[n.attrs.id,n.attrs.x,n.attrs.cx]))
  await shot(k)
 }
 await act('#svgcontent #box');await key('ArrowRight');await snap('box-moved')
 await act('#tool_undo');await act('#svgcontent #sun');await key('ArrowLeft');await snap('sun-moved')
 let tabs=[]
 for(let k=0;k<65;k++){
   await p.keyboard.press('Tab')
   let f=await p.evaluate(()=>[document.activeElement.id,document.activeElement.localName])
   tabs.push(f)
   if(f[0]==='tool_undo')break
 }
 write('tab',tabs)
 await snap('focused')
 if(tabs.at(-1)[0]!=='tool_undo')return
 await key('ArrowRight');await snap('focused-arrow')
 await key('Enter');await snap('enter')
 await key('Tab');await snap('tab-redo')
 if(await p.evaluate(()=>document.activeElement.id==='tool_redo')){
  await key('Space');await snap('space')
  await act('#svgcontent #box');await key('ArrowLeft');await snap('box-again')
 }
})
