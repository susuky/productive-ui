const {run,names,sizes}=require('./env.cjs'),{versions,state,attempt}=require('./nav.cjs')
run(async fresh=>{for(const name of names){
 const q=await fresh(name,sizes[4],'explore/'+name+'-panel')
 await attempt(q,async q=>{await versions(q);await state(q,'start')})
}})
