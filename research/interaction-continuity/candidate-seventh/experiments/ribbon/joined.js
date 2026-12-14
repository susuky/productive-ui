for(const [i,id] of ['av','bv'].entries()){
 const entry=document.createElement('input')
 Object.assign(entry,{id,type:'number',step:'0.1',inputMode:'decimal',value:state[i]})
 entry.setAttribute('aria-label',(i?'B':'A')+' divider, cm')
 $(id).replaceWith(entry)
 entry.addEventListener('change',()=>{
  const previous=[...state]
  if(entry.value!=='')state[i]=value(i,Number(entry.value))
  entry.value=state[i]
  commit(previous)
 })
 entry.addEventListener('keydown',e=>{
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
