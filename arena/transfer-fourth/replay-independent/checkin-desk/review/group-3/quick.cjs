const {aliases,screens,fs,run,path}=require('./common.cjs')
const {drive}=require('./drive.cjs')
const {reverse,query,initial,report}=require('./work.cjs')
run(async({fresh})=>{for(const a of aliases){
 const u=drive(await fresh(a,screens[4],'quick'))
 try{
  const folder='reopen/'+a+'/1440x900'
  const file=path.resolve(folder,fs.readdirSync(folder).find(f=>f.startsWith('handoff--')))
  await initial(u,file)
  await query(u,'C109','search')
  await u.act(u.btn(/^報到 .*C109/));await u.shot('quick')
  await reverse(u,'reversed')
  const again=u.btn(/^重做/)
  if(await u.has(again)){await u.act(again);await u.shot('again');await reverse(u,'repeated-undo');console.log('redo OK',a)}
  else console.log('after undo',a,(await u.p.locator('body').ariaSnapshot()).split('\n').filter(t=>t.includes('button')).join(' '))
 }catch(e){await report(u,'quick',e)}
 finally{await u.ctx.close()}
}}).catch(e=>{console.error(e);process.exitCode=1})
