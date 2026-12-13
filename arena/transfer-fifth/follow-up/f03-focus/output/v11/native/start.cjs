const {probe,map,image,put,peek}=require('./base.cjs')
probe(async({p,w,open,act,settle})=>{
const save=async n=>{await image(p,w+n);put(w+n+'.txt',await map(p));put(w+n+'.json',await peek(p))}
await save('blank');await open('Quay.svg','drum'); await save('import'); await act('#svgcontent #drum'); await settle();await save('sel');await act('#svgcontent #ferry');await settle();await save('word')
})
