const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,find,snapshot,ensurePanel,leave,work,importFile,job}=require('./ops.cjs')
const file=(name,s)=>JSON.parse(fs.readFileSync('desktop2/'+name+'/'+s+'-download.json')).file
run(async fresh=>{
 for(const name of names){
  await job(fresh,name,sizes[0],'reuse/'+name,async q=>{
   await importFile(q,'earlier',file(name,'A-new'))
   await work(q,'before')
   await importFile(q,'later',file(name,'final'))
   await work(q,'after')
   await leave(q)
   const next=await q.page.evaluate(()=>({text:editor.getValue(),preview:document.getElementById("out").innerHTML,title:document.title}))
   write(q.prefix+'/shown.json',next)
  })
 }
})
