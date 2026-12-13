const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,choose,controls,find,snapshot,ensurePanel,leave,put,save,download,native,work,importFile,scroll,inspect,restore,job,intro,upload,exporter,close,first,second}=require('./ops.cjs')
const {open}=require('./nav.cjs')
run(async fresh=>{
 for (const name of ['original/app',...names]){
   const dir='explore/'+name+'-upstream'
   await job(fresh,name,sizes[0],dir,async q=>{
    let u=await snapshot(q,'first')
    if(name==='original/app')console.log('original',JSON.stringify((await q.visible()).slice(0,22)),u.aria.slice(0,580))
    await open(q)
    await tap(q,/^Generate Shareable Link/i)
    let s=await snapshot(q,'share')
    console.log(name,JSON.stringify(s.visible.filter(e=>e[5]>60)),s.aria.slice(-580),q.dialogs)
   })
 }
})
