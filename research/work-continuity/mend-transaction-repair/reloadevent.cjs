const {run,btn,edit,jot,saveN,note,download,log,check,allchecks}=require('./helpers.cjs')
run(async via=>{
  const cases=Array.from({length:12},(_,i)=>['case-'+i,async (a,n,c)=>{
   a.on('console',m=>log('browser',{id:n,text:m.text()}))
   await a.addInitScript(()=>{
     const l=msg=>console.log(msg,Date.now(),document.visibilityState)
     for(const e of ['beforeunload','pagehide','visibilitychange','pageshow','submit','change','click'])addEventListener(e,ev=>l(e+' '+ev.target.id),true)
     const req=LockManager.prototype.request
     LockManager.prototype.request=function(key,cb){l('request '+key);return req.call(this,key,function(...args){l('acquired '+key);const result=cb(...args);l('done '+key);return result})}
   })
   await a.reload();await jot(a,n);await saveN(a);await a.reload()
   const saved=await download(a,n);check(n,saved.sessions[3].notes,n)
  }])
  await allchecks(via,cases,3)
})
