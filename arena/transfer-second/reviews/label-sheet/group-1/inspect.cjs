const{make,shot,names,ports}=require('./base.cjs');
make(async open=>{for(const a of names)for(const v of [ports[0],ports[4]]){
 const s=await open(a,v);try{await shot(s.p,'inspect/'+s.id);console.log(s.id)}finally{await s.ctx.close()}
}})
