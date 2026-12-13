const {run,log}=require('./chrome.cjs')
run(async via=>{
 const ctx=await via.context(),tabs=await Promise.all([1,2,3].map(()=>via.page(ctx)))
 for(const phase of ['run','yield','after','task','query']){
  const key='probe'+phase, n=240
  const times=await Promise.all(tabs.map((p,index)=>p.evaluate(async({key,phase,n,index})=>{
   const turn=()=>new Promise(r=>setTimeout(r,0))
   const task=()=>new Promise(r=>{const x=new MessageChannel();x.port1.onmessage=()=>{x.port1.close();x.port2.close();r()};x.port2.postMessage(1)})
   let t=performance.now()
   for(let i=0;i<n;i++)await navigator.locks.request('mend-test',async()=>{
    if(phase==='yield')await turn()
    if(phase==='task')await task()
    if(phase==='query')await navigator.locks.query()
    const x=JSON.parse(localStorage.getItem(key)||'[0,0,0]');x[index]++;localStorage.setItem(key,JSON.stringify(x))
    if(phase==='after')await turn()
   })
   return performance.now()-t
  },{key,phase,n,index})))
  const counts=await Promise.all(tabs.map(p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)))
  console.log({phase,n,counts,times});log('primitive',{phase,n,counts,times})
 }
 await ctx.close()
})
