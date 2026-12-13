const {run,screens,flow}=require('./basics.cjs')
async function change(r){
 await r.button('#tool_undo')
 await r.button('#tool_redo')
 await r.shape('dot91');await r.report('circle',true,true,350)
 await r.key('Tab');await r.report('tab',true,true,600)
 await r.key('k');await r.report('typed',true,true)
 await r.key('Tab');await r.report('left',true,true)
 const file=await r.save('changed')
 await r.button('#tool_undo');await r.report('undo',true,true)
 const back=await r.save('undo')
 await r.button('#tool_redo');await r.report('redo',true,true)
 return [file,back]
}
run(async()=>{
 const size=screens[2]
 const pair=await flow(size,'repeat',change)
 if(pair)for(const [i,file] of pair.entries())await flow(size,i?'back-open':'changed-open',async r=>{await r.report('reopened',true,true)},file,'tail29')
})
