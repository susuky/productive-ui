const {aliases,screens,run}=require('./common.cjs')
const {drive}=require('./drive.cjs')
const {initial,menu,reverse,report}=require('./work.cjs')
run(async({fresh})=>{for(const a of aliases){
 const u=drive(await fresh(a,screens[0],'reimport'))
 try{
  await initial(u)
  await reverse(u,'initial-undo')
  await menu(u)
  await u.file(u.btn(/^匯入活動/))
  const snap=await u.shot('second')
  console.log(a,snap.split('\n').filter(t=>/dialog|alert|匯入|復原|取消|開啟活動|確認|覆蓋|取代|替換|繼續/.test(t)).join('\n'))
 }catch(e){await report(u,'repeat',e)}
 finally{await u.ctx.close()}
}}).catch(e=>{console.error(e);process.exitCode=1})
