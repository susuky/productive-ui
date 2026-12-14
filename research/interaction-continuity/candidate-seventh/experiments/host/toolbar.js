function addSourceTools(editor, find, source) {
  const rack=document.createElement('nav')
  rack.setAttribute('aria-label','Source tools')
  Object.assign(rack.style,{display:'flex',gap:'8px',marginLeft:'auto',alignItems:'center'})
  const button=(label,action)=>{
    const control=document.createElement('button')
    control.type='button'
    control.textContent=label
    Object.assign(control.style,{background:'white',border:'1px solid #9299a3',color:'#1f2938',padding:'6px 10px',font:'inherit',borderRadius:'4px',cursor:'pointer',whiteSpace:'nowrap'})
    control.addEventListener('click',action)
    rack.appendChild(control)
  }
  button('Find',()=>find(editor))
  button('Save DOT',()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([source(editor)],{type:'text/plain;charset=utf-8'}))
    link.download='source.dot'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  })
  document.querySelector('#options').appendChild(rack)
}
