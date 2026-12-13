const {run,aliases,screens}=require('./common.cjs')
run(async({fresh})=>{for(const a of ['original',...aliases]){
 const u=await fresh(a,screens[0],'inspect')
 await u.shot('opened',true)
 await u.ctx.close()
 const v=await fresh(a,screens[4],'inspect')
 await v.shot('opened')
 await v.ctx.close()
}}).catch(e=>{console.error(e);process.exitCode=1})
