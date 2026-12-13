const {entries,sizes,save,path,run}=require('./base.cjs')
const {row}=require('./active.cjs')
const {create}=require('./receive.cjs')
const test=async (b,a,i)=>{
 const d='reading/'+a+'/'+sizes[i].join('x')
 const y=await create(b,a,i,d,path.resolve('screens/'+a+'/1440x900/downloads/handoff.json'))
 const r=await row(y,4,false).evaluate(el=>{
  const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const parts=[]
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   if(!node.nodeValue.trim())continue
   const range=document.createRange()
   range.selectNodeContents(node)
   const boxes=[...range.getClientRects()].filter(u=>u.width>0&&u.height>0).map(s=>{
    const m=document.elementFromPoint((s.left+s.right)/2,(s.top+s.bottom)/2)
    return {top:s.top,bottom:s.bottom,left:s.left,right:s.right,readable:s.top>=0&&s.left>=0&&s.bottom<=innerHeight&&s.right<=innerWidth&&el.contains(m)}
   })
   if(boxes.length)parts.push({text:node.nodeValue,boxes})
  }
  return {width:innerWidth,height:innerHeight,button:b.toJSON(),centerTappable:el.contains(document.elementFromPoint(x,y)),parts}
 })
 save(d+'/row.json',r)
 console.log(a,i,r.centerTappable,r.parts.filter(t=>t.boxes.some(s=>!s.readable)).map(t=>t.text))
 await y.p.context().close()
}
run(async b=>{for(const a of entries)await Promise.all([1,2,3,4].map(i=>test(b,a,i)))})
