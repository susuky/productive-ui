const {run,names,sizes,read,write,intake}=require('./env.cjs'),{attempt,versions,tap,choose,controls,find}=require('./nav.cjs')
async function receive(q,file=intake){
 await versions(q);await choose(q,/(?:Import|Open) JSON/i,file)
 await q.shot('prompt');write(q.prefix+'/prompt.txt',await q.aria())
 await tap(q,/^Replace/);await q.shot('received-first');write(q.prefix+'/received-first.txt',await q.aria())
 if(await find(q,/^Versions$|Versions \(Alt|Save or compare versions/)) await versions(q)
 await q.shot('select');write(q.prefix+'/select.txt',await q.aria())
 await tap(q,/(^|\s)[#v]1\b/)
 await q.shot('active');write(q.prefix+'/active.txt',await q.aria())
}
if(require.main===module)run(async fresh=>{for(const name of names){
 await Promise.all(sizes.map(async size=>{
 const q=await fresh(name,size,'visual/'+name+'/'+size.join('x')+'/transfer')
 await attempt(q,receive)
 }))}})
module.exports={receive}
