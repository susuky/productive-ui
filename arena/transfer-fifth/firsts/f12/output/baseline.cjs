require('./base.cjs')(async(b,url)=>{
await Promise.all([[1280,760],[390,640],[320,480]].map(async([w,h])=>{
 try {
 const {p,snap,point,state}=await require('./open.cjs')(b,url,w,h)
 await snap('harbor')
 await point('#mainsail',.75,.76)
 await snap('selected')
 console.log(w,await state(),await p.locator('#workarea').boundingBox())
 } catch(e) {console.log(w,e.message)}
}))
})
