const {run,aliases,screens}=require('./common.cjs')
const {drive}=require('./drive.cjs')
run(async({fresh})=>{for(const a of ['original',...aliases]){
 for(const s of [screens[0],screens[4]]){
 const u=drive(await fresh(a,s,'explore'))
 try{await u.file(u.btn("匯入活動"));await u.shot('received',s===screens[0])}catch(e){console.error(a,s,e.message);await u.shot('error')}
 await u.ctx.close()
 }
}}).catch(e=>{console.error(e);process.exitCode=1})
