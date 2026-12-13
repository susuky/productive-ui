const {fs,path,entries,sizes,save,log,settle,aria,snap,open,run}=require('./base.cjs')
const stamp=()=>new Date().toISOString(), sessions=[], sleep=t=>new Promise(r=>setTimeout(r,t))
const step=async (name,items,b)=>{
 console.log(name,stamp())

 const task=require('./'+name+'.cjs')
 for(let item of items){
  log('session.jsonl',{at:stamp(),name,pre:item.d})
  try{
    if(name==='handoff' && item.a==='V32')await require('./handoff-radio.cjs')(item,b)
    else if(!(name==='reverse' && item.a==='V16'))await task(item,b)
    // V16 的更精確 JSON 選項由 handoff.cjs 開頭的 reverse2.cjs 執行。
    log('session.jsonl',{at:stamp(),name,finished:item.d})}
  catch(e){log('session.jsonl',{at:stamp(),name,failed:item.d,error:String(e.stack)});await snap(item.p,item.d+'/'+name+'-error').catch(()=>{})}
 }
 save('proceed/'+name+'-done',stamp())
}
run(async b=>{
 for(let a of entries)for(let i=0;i<sizes.length;i++){
  const d='screens/'+a+'/'+sizes[i].join('x'),p=await open(b,a,i)
  p.on('dialog',async x=>{log(d+'/dialogs.jsonl',{text:x.message(),action:'accept'});await x.accept()})
  sessions.push({a,i,d,p});await snap(p,d+'/initial',80)
 }
 save('proceed/initial-done',stamp())
 for(const name of ['import','active','active-fix'])await step(name,sessions,b)
 for(const x of sessions)if(x.i)await x.p.context().close()
 for(const name of ['add','reverse','handoff','receive','continue','return'])await step(name,sessions.filter(s=>!s.i),b)
})
