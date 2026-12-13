for(const p of products)for(const size of sizes){
 const s=await open(p.alias,size)
 s.page.setDefaultTimeout(3000)
 await snap(s,'initial')
}
