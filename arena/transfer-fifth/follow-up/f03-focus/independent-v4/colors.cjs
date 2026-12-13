const {run,screens,flow}=require('./basics.cjs')
run(async()=>{
const size=screens[0]
const file=await flow(size,'color',async r=>{
 await r.shape('block77');await r.shape('dot91',true)
 await r.button('#palette-toggle')
 await r.report('selected')
 await r.button('#palette-swatches button[data-color="#007FFF"]')
 await r.report('blue',true,true)
 await r.button('#tool_undo');await r.report('undo')
 await r.button('#tool_redo');await r.report('redo')
 await r.shape('tail29');await r.report('path')
 await r.key('ArrowDown');await r.report('moved',true,true)
 return r.save()
})
if(file)await flow(size,'color-open',async r=>{await r.report('reopened')},file,'tail29')
})
