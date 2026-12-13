const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
 await open('A.svg','box');await act('#svgcontent #box')
 await act('#elem_class input');await p.keyboard.type('bay',{delay:25});await key('Enter')
 const snap=async k=>{
  const s=await snapshot(k)
  write(k,s.selected,s.focus[0][1],s.tree.children.at(-1).children.map(n=>[n.attrs.id,n.attrs.class,n.attrs.cx]))
  await shot(k)
 }
 await snap('committed')
 await act('#svgcontent #sun');await snap('selected')
 await key('ArrowRight');await snap('right')
 await p.keyboard.type('q');await snap('typed')
 write('saved',await save(e,file(w+'-typed.svg')))
})
