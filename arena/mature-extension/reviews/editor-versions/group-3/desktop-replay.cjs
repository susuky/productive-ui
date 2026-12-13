const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,choose,controls,find,snapshot,ensurePanel,leave,put,save,download,native,work,importFile,scroll,inspect,restore,job,intro,upload,exporter,close,first,second}=require('./ops.cjs')
const {open}=require('./nav.cjs')
const sentinel={draft:d.sentinelDraft,versions:[d.sentinelVersion]}
write('inputs/sentinel.json',sentinel);write('inputs/invalid.json',d.invalid)
async function baseline(q){
 await put(q,'baseline',d.baseline)
 await tap(q,/^Browser Save/);await snapshot(q,'browser-save'); if(await find(q,/^OK$/i)){await tap(q,/^OK$/i);await q.wait(420)}
}
async function reload(q){
 await q.page.reload({waitUntil:'load'});await q.wait(250)
 await snapshot(q,'reload');await work(q,'reload')
}
async function compare(q,s,target){
 await ensurePanel(q);await tap(q,target);await inspect(q,s)
}
async function desktop(q){
 await baseline(q)
 await put(q,'A',d.versionA)
 await save(q,'A',d.sameName)
 await work(q,'A-new')
 await leave(q);await put(q,'B',d.versionB)
 await work(q,'B-before-save')
 await save(q,'B',d.sameName)
 await work(q,'B-new')
 await compare(q,'equal',second)
 await leave(q);await put(q,'draft',d.draft)
 await work(q,'draft-before')
 await compare(q,'A',first)
 await compare(q,'B',second)
 await work(q,'draft-after')
 await leave(q);await snapshot(q,'after-comparisons')
 await compare(q,'selectA',first)
 await restore(q,'A',true)
 await compare(q,'selectB',second)
 await restore(q,'B',true)
 const pack=await work(q,'final')
 await leave(q)
 await reload(q)
 return pack
}
async function other(q,file,cancel=false){
 await baseline(q)
 await importFile(q,'sentinel','inputs/sentinel.json')
 await work(q,'sentinel')
 if(cancel){
   await importFile(q,'cancel',file,'cancel');await work(q,'cancel')
   await importFile(q,'invalid','inputs/invalid.json','invalid');if(!await find(q,exporter)&&await find(q,/^Close$|^OK$/i))await tap(q,/^Close$|^OK$/i);await work(q,'invalid')
 }
 await importFile(q,'replace',file)
 await work(q,'replaced')
 await leave(q);await reload(q)
}
run(async fresh=>{
 for (const name of names){
  const dir='desktop2/'+name
  await job(fresh,name,sizes[0],dir,async q=>{
   const pack=await desktop(q)
   await Promise.all([job(fresh,name,sizes[0],dir+(['X07','X02'].includes(name)?'/peer2':'/peer'),q=>other(q,pack.file,true)),job(fresh,name,sizes[0],dir+'/fixture',q=>other(q,intake))])
  })
  console.log('desktop',name)
 }
})
