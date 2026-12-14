const $=id=>document.getElementById(id)
const variant=new URLSearchParams(location.search)
document.body.dataset.layout=variant.get('layout')||'inline'
const loom=$('loom'),grips=[$('a'),$('b')],key='selvedge'
const px=v=>24+262*v/120,decimal=v=>Math.round(v*10)/10
const undo=[],redo=[]
let state=JSON.parse(localStorage.getItem(key)||'[36,78]'),active
function bounds(i){return i?[state[0]+4,116]:[4,state[1]-4]}
function value(i,n){const [a,b]=bounds(i);return decimal(Math.min(b,Math.max(a,n)))}
function render(){
 $('clay').textContent=state[0]+' cm'
 $('oat').textContent=decimal(state[1]-state[0])+' cm'
 $('sea').textContent=decimal(120-state[1])+' cm'
 $('oatBar').setAttribute('width',px(state[1])-24)
 $('clayBar').setAttribute('width',px(state[0])-24)
 grips.forEach((g,i)=>{
  const [a,b]=bounds(i)
  g.setAttribute('transform','translate('+px(state[i])+' 0)')
  g.setAttribute('aria-valuemin',decimal(a));g.setAttribute('aria-valuemax',decimal(b))
  g.setAttribute('aria-valuenow',state[i])
  g.setAttribute('aria-valuetext',state[i]+' cm')
  const v=$(i?'bv':'av')
  if(v.tagName==='OUTPUT')v.value=state[i]+' cm'
  else if(document.activeElement!==v)v.value=state[i]
 })
 $('undo').disabled=!undo.length
 $('redo').disabled=!redo.length
}
function persist(){localStorage.setItem(key,JSON.stringify(state));render()}
function commit(before){
 if(state[0]!==before[0]||state[1]!==before[1]){undo.push(before);redo.length=0;persist()}
 else render()
}
function historyMove(from,to){
 if(!from.length)return
 to.push([...state]);state=from.pop();persist()
}
$('undo').onclick=()=>historyMove(undo,redo)
$('redo').onclick=()=>historyMove(redo,undo)
for(let i=0;i<=120;i+=5){
 const tick=document.createElementNS('http://www.w3.org/2000/svg','path')
 tick.setAttribute('d','M'+px(i)+' 120v'+(i%20===0?9:4));tick.setAttribute('stroke','#695e4e')
 $('ruler').appendChild(tick)
}
function pos(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(loom.getScreenCTM().inverse()).x}
loom.addEventListener('pointerdown',e=>{
 const grip=e.target.closest('.grip')
 if(!grip||active||e.button!==0)return
 const i=Number(grip.dataset.index)
 active={id:e.pointerId,i,start:pos(e),before:[...state]}
 grip.classList.add('active');grip.focus({preventScroll:true})
 loom.setPointerCapture(e.pointerId)
})
function move(e){
 if(!active||e.pointerId!==active.id)return
 const {i,start,before}=active
 state[i]=value(i,before[i]+(pos(e)-start)*120/262);render()
}
loom.addEventListener('pointermove',move)
function end(e){
 if(!active||active.id!==e.pointerId)return
 const {i,before}=active
 if(e.type==='pointerup')move(e)
 else state=before
 grips[i].classList.remove('active');active=null
 commit(before)
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])loom.addEventListener(name,end)
grips.forEach((g,i)=>g.addEventListener('keydown',e=>{
 const delta={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
 if(!delta&&!['Home','End'].includes(e.key))return
 e.preventDefault()
 const before=[...state]
 state[i]=value(i,delta?state[i]+delta*(e.shiftKey?10:1):e.key==='Home'?0:120)
 commit(before)
}))
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target.tagName!=='INPUT'){
  e.preventDefault();e.shiftKey?historyMove(redo,undo):historyMove(undo,redo)
 }
})
render()
