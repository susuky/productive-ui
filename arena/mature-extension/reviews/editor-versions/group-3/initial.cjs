const {run,names,sizes,read,write}=require('./env.cjs'),{attempt,open}=require('./nav.cjs')
run(async fresh=>{for(const name of names){
 await Promise.all(sizes.map(async size=>{
 const q=await fresh(name,size,'visual/'+name+'/'+size.join('x')+'/open')
 await attempt(q,async q=>{await open(q);await q.shot('initial');write(q.prefix+'/initial.txt',await q.aria())})
 }))}})
