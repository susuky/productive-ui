const {fs,run,order,ctx,open,snap}=require('./base.cjs')
run(async()=>{for(let a of order)for(let [w,h] of [[1440,900],[320,480]]){const c=await ctx(w,h);try{const p=await open(c,a);let key='survey/'+a+'-'+w;await snap(p,key);console.log(key,fs.readFileSync(key+'.txt','utf8').slice(0,3200))}finally{await c.close()}}})
