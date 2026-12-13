const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short,input,record,swipe,type,toggle,edit,save}=require('./actions.cjs')
const {ready,isEdit,done,exp,add,erase,choose,zone,relaunch,phoneEdit}=require('./flow.cjs')
run(async({open,b,url})=>{
 for(let a of process.argv.slice(3)){
  let p=await open(a),stem=process.argv[2]+'/'+a,prev='first/'+a
  fs.mkdirSync(process.argv[2],{recursive:true})
  p.log=stem+'.jsonl'
  try{
    let base=prev+'-active/'
    await load(p,path.resolve(base+fs.readdirSync(base)[0]))
    await ready(p,stem+'-active-received-first')
    if(await isEdit(p))await done(p)
   await add(p,a,stem)
   await erase(p,a,stem)
   await exp(p,stem+'-work','CSV')
   await zone(p)
   await choose(p,a,/已固定/)
   await done(p)
   await ready(p,stem+'-settled')
   p=await relaunch(p)
   await ready(p,stem+'-reopened')
   let file=await exp(p,stem+'-handoff')
   await p.context().close()
   p=await open(a,4);p.log=stem+'.jsonl'
   await load(p,file)
   await ready(p,stem+'-received-first')
   await exp(p,stem+'-received')
   await phoneEdit(p,a,stem)
   let back=await exp(p,stem+'-phone')
   await p.context().close()
   p=await open(a);p.log=stem+'.jsonl'
   await load(p,back);await ready(p,stem+'-desktop-received-first')
   await exp(p,stem+'-back')
   if(await isEdit(p))await done(p)
   await choose(p,a,/晚場使用/);await ready(p,stem+'-reserve')
   if(await isEdit(p))await done(p)
   await exp(p,stem+'-back','CSV')
   await go(p,'全館');await go(p,/^(Zoom in|放大)$/);await go(p,/^(Zoom out|縮小)$/);await ready(p,stem+'-cycle')
   say('complete',a)
  }catch(e){say('FAIL',a,e.stack);if(!p.isClosed())await ready(p,stem+'-error')}
  if(!p.isClosed())await p.context().close()
 }
}).catch(e=>{console.error(e);process.exitCode=1})
