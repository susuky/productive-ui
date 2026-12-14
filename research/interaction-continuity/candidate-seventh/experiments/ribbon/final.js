for(const [i,id] of ['av','bv'].entries()){
 const entry=document.createElement('input')
 Object.assign(entry,{id,type:'number',step:'0.1',inputMode:'decimal',value:state[i]})
 entry.setAttribute('aria-label',(i?'B':'A')+' divider, cm')
 $(id).replaceWith(entry)
 entry.parentNode.append('cm')
 entry.addEventListener('change',()=>{
  const previous=[...state]
  if(entry.value!=='')state[i]=value(i,Number(entry.value))
  entry.value=state[i]
  commit(previous)
 })
 entry.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&!e.isComposing&&e.key.toLowerCase()==='a'){
   e.preventDefault()
   entry.select()
  }
  if(e.key==='Escape'&&!e.isComposing){
   e.preventDefault()
   entry.value=state[i]
  }
 })
}
loom.addEventListener('pointerdown',event=>{
 const handle=event.target.closest('.grip')
 if(handle&&!active&&event.button===0)handle.focus({preventScroll:true})
},true)
const sheet=document.createElement('style')
sheet.textContent=[
 '#loom{touch-action:pan-y pinch-zoom}',
 '#controls{font-size:.9rem}',
 'header{flex-wrap:wrap}',
 'dl{grid-template-columns:repeat(auto-fit,minmax(min(100%,4.8em),1fr));row-gap:.35rem}',
 '#controls{flex-wrap:wrap}',
 '#controls label{flex:1 1 7.8em;justify-content:center}',
 'input{max-width:5.7em}',
 '.grip text{dominant-baseline:central;transform:translateY(-5px)}'
].join('')
document.head.appendChild(sheet)
