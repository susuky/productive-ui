const {run,open,log,entries,dims,screen}=require('../common.cjs');
run(async b=>{for(const {alias} of entries)for(const v of [dims[0],dims[4]]){const o=await open(b,alias,v);await screen(o,'probe/'+o.prefix+'-intro');await log(o,'intro');await o.ctx.close()}})
