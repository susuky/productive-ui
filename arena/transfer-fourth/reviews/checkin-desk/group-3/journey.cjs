const {aliases,delay,screens}=require('./common.cjs')
const {drive}=require('./drive.cjs')
const {open,change,notes,check}=require('./steps.cjs')
const {reopen}=require('./reopen.cjs')
const {out,query,status,report,afterSave,initial,receiver}=require('./work.cjs')
async function first(u){
 try{
  await afterSave(u,!u.mobile)
  if(!u.mobile){
    await status(u,2);await u.shot('present')
    await out(u,'present','csv')
    await status(u,0)
    await open(u,'C111');await u.shot('C111-reselected')
  }
  u=await reopen(u,'reopen')
  await u.shot('reopened')
  const result=await out(u,'handoff')
  console.log('reopened',u.dir)
  return result
 }catch(e){await report(u,'first',e)}
 finally{await u.ctx.close()}
}
module.exports=async(kept,env)=>{
 for(const a of aliases){
   const sessions=kept.filter(u=>u.alias===a)
   const results=await Promise.all(sessions.map(first))
   const handoff=results[0]
   if(!handoff)continue
   const returned=await Promise.all(screens.slice(1).map(async s=>{
     const u=drive(await env.fresh(a,s,'receive'))
     try{
       const result=await receiver(u,handoff)
       console.log('returned',u.dir)
       return result
     }catch(e){await report(u,'receive',e)}finally{await u.ctx.close()}
   }))
   for(const target of [a,'original']){
     const file=returned.filter(Boolean).at(-1)
     if(!file)continue
     const u=drive(await env.fresh(target,screens[0],'return-'+a))
     try{
       await initial(u,file)
       await out(u,'back')
       await out(u,'visible','csv')
       await open(u,'C114')
       await change(u,'補發票卡')
       await u.shot('next')
       await out(u,'next')
       console.log('next',u.dir)
     }catch(e){await report(u,'next',e)}finally{await u.ctx.close()}
   }
 }
}
