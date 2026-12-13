const {run,aliases,screens}=require('./common.cjs')
const {drive}=require('./drive.cjs')
run(async({fresh})=>{for(const a of aliases){
 const u=drive(await fresh(a,screens[4],'open'))
 try{await u.file(u.btn("匯入活動"));await u.shot('received-first');await u.act(u.btn(/^開啟 .*C111/));await u.shot('editing'); console.log(a,(await u.p.locator('body').ariaSnapshot()).split('\n').filter(t=>/dialog|textbox|radio|checkbox|儲存|備註|取消|關閉|返回|重設/.test(t)).join('\n'))
 for(const l of [u.p.getByRole('checkbox'),u.role('radio','已報到'),u.role('textbox','備註')])if(await u.has(l))console.log(l.toString(),await u.observe(l))
 }catch(e){console.error(a,e.message);await u.shot('error')}
 await u.ctx.close()
}}).catch(e=>{console.error(e);process.exitCode=1})
