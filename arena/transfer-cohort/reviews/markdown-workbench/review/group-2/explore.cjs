const {run,write,aliases}=require('./harness.cjs')
run(async({open})=>{for(const id of aliases)for(const [w,h] of [[1440,900],[320,480]]){
 const {ctx,issues,shot,body}=await open(id,w,h)
 await shot('first-look/'+id+'-'+w)
 const snapshot=await body();write('first-look/'+id+'-'+w+'.txt',snapshot)
 console.log(id,w,issues,snapshot.slice(0,w===1440?1750:650))
 await ctx.close()
}})
