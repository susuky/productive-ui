const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,choose,controls,find,snapshot,ensurePanel,leave,put,save,download,native,work,importFile,scroll,inspect,restore,job,intro,upload,exporter,close,first,second}=require('./ops.cjs')
run(async fresh=>{
 for(const name of names){
 const file=JSON.parse(fs.readFileSync('desktop2/'+name+'/final-download.json','utf8')).file
 await Promise.all(sizes.slice(1).map(size=>job(fresh,name,size,'touch/'+name+'/'+size.join('x'),async q=>{
   await importFile(q,'desktop',file)
   await versions(q);await tap(q,second);await inspect(q,'B')
   await tap(q,/^Restore/);await snapshot(q,'B-restored')
   if(await find(q,/^Undo$/))await tap(q,/^Undo$/)
   else{q.log.push({action:'Keyboard Control+z as prompted'});await q.page.keyboard.press('Control+z')}
   await snapshot(q,'B-undo')
   await work(q,'from-touch');await leave(q)
   await tap(q,/^Reading Mode/);await snapshot(q,'read-once')
   const t=(await controls(q)).find(e=>e[6]==='ok'&&/Read|Editing Mode|^Edit$|Edit Mode/i.test(e[2]))
   if(t){await q.point(t[4],t[5],'return to writing');await snapshot(q,'read-return')}
 })))
 }
})
