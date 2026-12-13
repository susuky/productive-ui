const {run,aliases,screens}=require('./common.cjs')
const {drive}=require('./drive.cjs')
const {files}=require('./steps.cjs')
run(async({fresh})=>{for(const a of aliases){
 const u=drive(await fresh(a,screens[0],'menu'))
 try{await u.file(u.btn("匯入活動"));await u.act(files(u));const snap=await u.shot('options');console.log(a,snap.split('\n').filter(t=>/menuitem|dialog|下載|名單|匯出|匯入|關閉|交班|交接|JSON|CSV/.test(t)).join('\n'))}catch(e){console.error(a,e.message);await u.shot('error')}
 await u.ctx.close()
}}).catch(e=>{console.error(e);process.exitCode=1})
