const {run,log}=require('./driver.cjs')
run(async via=>{
const ctx=await via.context(),tabs=await Promise.all([1,2,3].map(()=>via.page(ctx)))
for(const useLock of [false,true]){
 const key='test'+useLock, n=500
 const times=await Promise.all(tabs.map((p,index)=>p.evaluate(async({key,useLock,n,index})=>{
  let t=performance.now()
  for(let i=0;i<n;i++){
    const increment=()=>{const x=JSON.parse(localStorage.getItem(key)||'[0,0,0]');x[index]++;localStorage.setItem(key,JSON.stringify(x))}
    if(useLock)await navigator.locks.request('mend-test',increment)
    else{increment();await new Promise(r=>setTimeout(r,0))}
  }
  return performance.now()-t
 },{key,useLock,n,index})))
 const counts=await Promise.all(tabs.map(p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)))
 console.log({useLock,n,counts,times});log('primitive',{useLock,n,counts,times})
}await ctx.close()})
