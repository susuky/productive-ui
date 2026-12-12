const {entries,viewports,save,snap,visible,run}=require('./shared.cjs')
run(async fresh=>{for(const {alias} of entries){
await Promise.all(viewports.map(async viewport=>{const errors=[],p=await fresh(alias,viewport,errors),name='visual/'+alias+'-'+viewport.join('x')+'-start';try{await snap(p,name);save(name+'.json',{viewport,...await visible(p),errors})}finally{await p.context().close()}}));console.log(alias,'ok')}}).catch(e=>{console.error(e);process.exitCode=1})
