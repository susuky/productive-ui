'use strict'
const {table,screens}=require('./harness.cjs')
table('direct',screens.flatMap(s=>['undo','redo'].map(action=>[s[0],'candidate',action])),async ({start,open,state,check,act,key,save,args,path,fixtures,note,shoot})=>{
 const {page:p}=await start()
 await open(path.join(fixtures,'tags.svg'),'tag')
 await act('#svgcontent #tag')
 await key('ArrowRight')
 const first=await state('first-arrow')
 check('move tag to 17',first.shapes.tag.bbox[0]===17,first.shapes.tag.bbox)
 const find=async(id)=>{
   const chain=[]
   for(let i=0;i<40;i++){
     await p.keyboard.press('Tab')
     const focus=await p.evaluate(()=>[document.activeElement.id,document.activeElement.tagName,document.activeElement.matches(':focus-visible')])
     chain.push(focus)
     if(focus[0]===id){note('Tab',{chain});await shoot(id);return}
   }
   note('Tab',{chain});throw Error(id+' not reached')
 }
 await find('tool_undo')
 await key('Enter')
 const undo=await state('after-undo')
 check('Undo focus and geometry',undo.focus[0]==='tool_undo'&&undo.focus[2]&&undo.shapes.tag.bbox[0]===16,[undo.focus,undo.shapes.tag.bbox])
 const redo=args[2]==='redo'
 if(redo){
   await find('tool_redo')
   await key('Space')
   const replay=await state('after-redo')
   check('Redo focus and geometry',replay.focus[0]==='tool_redo'&&replay.focus[2]&&replay.shapes.tag.bbox[0]===17,[replay.focus,replay.shapes.tag.bbox])
 }
 await act('#svgcontent #seal')
 const next=await state('new-selection',true)
 check('select seal',next.selected.join()==='seal'&&next.shapes.seal.bbox[0]===117,[next.focus,next.selected,next.shapes.seal.bbox])
 await key('ArrowRight')
 const result=await state('second-arrow',true)
 check('move seal only',result.shapes.seal.bbox[0]===118&&result.shapes.tag.bbox[0]===(redo?17:16)&&result.history.undo===next.history.undo+1&&result.history.redo===0,[result.focus,result.shapes.seal.bbox,result.history])
 await save('seal.svg')
})

