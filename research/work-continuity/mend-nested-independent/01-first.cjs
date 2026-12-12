module.exports=async({p,c,b,u,wait,shot,ui,context,get,newp,fs,assert})=>{
await shot(p,"desktop-initial");await ui(p);let m=await context(390,844),mob=await newp(m,u);await shot(mob,"mobile-initial");let s=await context(320,480),sm=await newp(s,u);await shot(sm,"small-initial")
}
