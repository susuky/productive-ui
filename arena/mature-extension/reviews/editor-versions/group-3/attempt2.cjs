const {run,names,sizes,read,write,intake}=require('./env.cjs'),{attempt,versions,tap,choose,controls,find}=require('./nav.cjs')
run(async fresh=>{for(const name of names){
 const q=await fresh(name,sizes[4],'explore/'+name+'-file')
 await attempt(q,async q=>{
 await versions(q);await choose(q,/(?:Import|Open) JSON/i,intake)
 await q.shot('choice');console.log(name,(await q.aria()).split('dialog').at(-1),q.dialogs)
 const accept=await find(q,/^Replace|^Import$|^Open$/)
 if(accept&&q.dialogs.length===0){await q.point(accept[4],accept[5],'accept');await q.shot('received-first')}
 if(await find(q,/^Versions$|Versions \(Alt|Save or compare versions/))await versions(q)
 await q.shot('after');console.log(JSON.stringify((await controls(q)).filter(e=>e[6]==='ok')))
 })}})
