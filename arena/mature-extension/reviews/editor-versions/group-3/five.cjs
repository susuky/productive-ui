const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,choose,controls,find,snapshot,ensurePanel,leave,put,save,download,native,work,importFile,scroll,inspect,restore,job,intro,upload,exporter,close,first,second}=require('./ops.cjs')
const {receive}=require('./visual.cjs')
run(async fresh=>{
 for (const name of names) {
  await Promise.all(sizes.map(async size=>{
   const dir='flow/'+name+'/'+size.join('x')
   await job(fresh,name,size,dir,async q=>{
    await receive(q)
    await inspect(q,'A')
    await restore(q,'A')
    const after=await native(q,'undo-verify','md')
    await put(q,'phone',d.phoneAppend,true)
    await save(q,'phone',d.phoneName)
    const j=await work(q,'phone')
    await leave(q)
    const m=await native(q,'phone','md'),h=await native(q,'phone','html')
    const result={undoExact:after.content===d.draft,mdExact:m.content===d.draft+d.phoneAppend,html:h.rendered,work:j.parsed}
    write(dir+'/actual.json',result)
    await job(fresh,name,sizes[0],dir+'/return',async b=>{
      await importFile(b,'return',j.file)
      const t=await work(b,'returned')
      write(dir+'/returned.json',t.parsed)
    })
   })
  }))
  console.log('done',name)
 }
})
