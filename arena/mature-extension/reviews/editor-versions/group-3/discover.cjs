const {run,write,names,sizes}=require('./env.cjs')
run(async fresh=>{
for (const name of names)for(const [w,h] of [sizes[0],sizes[4]]){
 const q=await fresh(name,[w,h],'explore/'+name+w)
 await q.shot('start')
 console.log(name,w,JSON.stringify((await q.visible()).filter(el=>el[5]<160).slice(0,20)))
 await q.close()
}})
