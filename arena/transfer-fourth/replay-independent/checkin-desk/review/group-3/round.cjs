const {run,aliases,screens,delay,fs}=require('./common.cjs')
const {drive}=require('./drive.cjs')
const {short}=require('./steps.cjs')
run(async(env)=>{
 const kept=[]
 for(const a of aliases){
  for(const size of screens){
   const u=drive(await env.fresh(a,size,'round'))
   try{await short(u);u.finalRound=true;kept.push(u);console.log('active',a,size)}
   catch(e){console.log('error',a,size,e.message);u.log('fail',{error:e.stack});await u.shot('fault');await u.ctx.close()}
  }
 }
 console.log('visual ready',kept.length)
 const since=Date.now()
 while(!fs.existsSync('visual-first.json')||!fs.existsSync('continue.cjs')){
   if(Date.now()-since>830000)throw Error('No visual decision yet')
   await delay(1000)
 }
 await require('./continue.cjs')(kept,env)
}).catch(e=>{console.error(e);process.exitCode=1})
