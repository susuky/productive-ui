const {run,order}=require('./common.cjs')
run(async fresh=>{for(const a of order){
 let c=await fresh(a);await c.snap('welcome')
 let ui=(await c.aria()).split('\n').filter(x=>/button |textbox|link |combobox/.test(x)).slice(0,17)
 console.log(a,ui.join('\n'))
 await c.ctx.close()
}})
