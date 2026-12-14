for(const [i,id] of ['av','bv'].entries()){
 const entry=document.createElement('input')
 Object.assign(entry,{id,type:'number',step:'0.1',inputMode:'decimal',value:state[i]})
 entry.setAttribute('aria-label',(i?'B':'A')+' divider, cm')
 $(id).replaceWith(entry)
 entry.addEventListener('change',()=>{
  const previous=[...state]
  if(entry.value!=='')state[i]=value(i,Number(entry.value))
  commit(previous)
 })
}
