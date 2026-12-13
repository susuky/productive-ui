const {run,order}=require('./common.cjs'),{hit}=require('./controls-probe.cjs'),{open,transfer}=require('./stages-probe.cjs')
run(async fresh=>{for(let index of [0,4])for(const a of order){
 let c=await fresh(a,index,'probe-select')
 try{
 await transfer(c);await open(c);await c.snap('list')
 console.log(a,index,(await c.aria()).split('dialog "Versions"').at(-1).slice(0,1400))
 }catch(e){console.log(a,String(e).slice(0,270));await c.snap('problem')}
 await c.ctx.close()
}})
