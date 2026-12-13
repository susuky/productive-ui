const {fs,aliases,sizes,run,open,snap}=require('./common.cjs')
run(async b=>{
 for (let a of aliases)for (let size of [sizes[0],sizes[4]]) {
  const p=await open(b,a,size)
  const s=await snap(p)
  fs.writeFileSync('attempts/'+a+'-'+size[0]+'-controls.txt',s)
  console.log(a,size[0],s.slice(0,3600))
  await p.context().close()
 }
})
