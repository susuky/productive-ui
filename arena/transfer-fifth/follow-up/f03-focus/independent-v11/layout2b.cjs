const {run,eq,fields,n,state}=require('./lab3.cjs')
const shift=(base,next)=>base.glyphs.map(([x,y],i)=>[+(next?.glyphs[i]?.[0]-x).toFixed(2),+(next?.glyphs[i]?.[1]-y).toFixed(2)])
const samePosition=(a,b)=>eq(a?.glyphs,b?.glyphs)&&eq(a?.x,b?.x)&&eq(a?.y,b?.y)&&eq(a?.children,b?.children)
function move(id) {return async({fresh,w,m,check,log})=>{
const e=await fresh(),{p,select,hit,drag,press,capture,undo,redo,download,settle,image,attr}=e
const target=s=>fields(s,id)
const base=await capture('原始');await select(id)
let current=target(base)
for(let label of ['右','下','拖曳','X','Y']){
 const pre=await state(p)
 if(!pre.selection.includes(id))await select(id)
 const prev=target(await state(p));const b=await capture(label+'/之前')
 if(label==='右'||label==='下')await press(label==='右'?'ArrowRight':'ArrowDown')
 else if(label==='拖曳'){let [x,y]=await hit(id);await drag(x,y,x+10,y+10)}
 else await attr(label==='X'?'selected_x':'selected_y',label==='X'?(id==='verse'?'129':'31'):(id==='relative'?'115':'77'),label==='X'?'Enter':'Tab')
 await settle()
 const s=await capture(label+'/改動'), next=target(s)
 const d=shift(prev,next);let ok=d.length&&d.every(v=>eq(v,d[0]))&&s.undo===b.undo+1&&next?.str===prev.str
 if(label==='右'||label==='X')ok=ok&&d[0][0]!==0&&d[0][1]===0
 if(label==='下'||label==='Y')ok=ok&&d[0][1]!==0&&d[0][0]===0
 if(label==='拖曳')ok=ok&&d[0].every(v=>v!==0)
 if(id==='explicit')ok=ok&&n(next?.x).length===4&&n(next?.y).length===4
 check(label+' 全字位移',ok,{d,x:next?.x,y:next?.y,u:[b.undo,s.undo],sel:s.selection})
 if(!next||s.undo===b.undo)continue
 await undo();let u=await capture(label+'/Undo')
 check(label+' Undo',samePosition(prev,target(u))&&u.undo===b.undo,[target(u)?.x,target(u)?.y,u.undo])
 await redo();let r=await capture(label+'/Redo')
 check(label+' Redo',samePosition(next,target(r))&&r.undo===s.undo,[target(r)?.x,target(r)?.y,r.undo])
 current=target(r)
}
await image('moved');const file=await download('translated')
const next=await fresh(file.file,'brick'),re=await next.capture('全新重開')
check('原生下載重開位置',samePosition(current,target(re)),[current?.glyphs,target(re)?.glyphs])
const hits=await next.p.locator('#svgcontent #'+id).evaluate(e=>Array.from({length:e.getNumberOfChars()},(_,i)=>{let q=e.getExtentOfChar(i),pt=new DOMPoint(q.x+q.width/2,q.y+q.height/2).matrixTransform(e.getScreenCTM());let h=document.elementFromPoint(pt.x,pt.y);return [pt.x,pt.y,h?.localName,h?.id,h?.parentNode?.id]}));log('重開命中',hits)
await next.select(id,1);const selected=await next.capture('重開已選');check('重開選字',selected.selection.includes(id),selected.selection);await next.press('ArrowLeft');await next.settle();const end=await next.capture('重開續左移')
const d=shift(target(re),target(end))
check('續移',d.length&&d.every(p=>eq(d[0],p))&&d[0][0]<0&&d[0][1]===0,d)
await next.download('further','#tool_save')
}}
function nav(id,old=false) {return async({fresh,w,m,check,log})=>{
 const file=old?'../output/v11/native/layout2-'+id+'-'+w+'/translated.svg':'native/r1-'+id+'-'+w+'-translated.svg'
 const e=await fresh(file,id),{capture,text,press,K,settle,undo,redo,download,image}=e
 const get=s=>fields(s,id),initial=await capture('原生下載重開')
 await text(id,1);const before=await capture('點字')
 check('進文字模式',eq(get(initial),get(before))&&initial.undo===before.undo,[initial.undo,before.undo])
 for(let k of ['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','ArrowRight']){
 await press(k);const s=await capture(k)
 check('純導航 '+k,eq(initial.items,s.items)&&initial.undo===s.undo&&initial.redo===s.redo,[get(s)?.str,s.undo,s.redo,s.caret])}
 await press('End');await K.type('J');await settle();let edited=await capture('真編輯')
 check('改字',get(edited)?.str.replace(/\s/g,'')===get(initial).str.replace(/\s/g,'')+'J'&&edited.undo===initial.undo+1,[get(edited)?.str,edited.undo])
 await undo();let u=await capture('撤銷還原排版')
 check('撤銷可回原始排版',eq(get(initial),get(u))&&u.undo===initial.undo,[get(u)?.str,get(u)?.children,u.undo])
 await image('undo');await download('restored')
 await redo();let r=await capture('重做')
 check('重做真編輯',eq(get(edited),get(r))&&r.undo===edited.undo,[get(r)?.str,r.undo])
 await download('modified')
}}
run({explicit:move('explicit'),verse:move('verse'),relative:move('relative'),tide:nav('tide',true),bell:nav('bell',true),verseNav:nav('verse'),relativeNav:nav('relative')})
