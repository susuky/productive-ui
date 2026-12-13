const {run,aliases,fs}=require('./base.cjs'),{bind}=require('./ui.cjs'),{query,reverse,download}=require('./flow.cjs')
run(async open=>{
for(const a of aliases){
 const u=bind(await open(a,4),'quick/'+a)
 try{
 const d=(a==='V33'?'repair/':'visual/')+a+'/1440x900/downloads/09-handoff/'
 await u.imp(d+fs.readdirSync(d)[0])
 await query(u,'C114')
 await u.snap('ready')
 await u.act(u.btn(/^報到 .*C114/),'名單列報到')
 await u.snap('one-tap',480)
 await reverse(u,'undo')
 await download(u,'after-undo')
 console.log(a,'ok')
 }catch(e){await u.err(e)}finally{await u.ctx.close()}
}
})
