const {run,screens,flow}=require('./basics.cjs')
async function shortest(s){
 const file=await flow(s,'tab',async r=>{
 await r.button('#tool_undo');await r.report('undo')
 await r.button('#tool_redo');await r.report('redo')
 await r.shape('dot91');await r.report('circle')
 await r.key('Tab');await r.report('one-tab',true,true,380)
 return r.save()})
 if(file)await flow(s,'tab-open',async r=>{await r.report('reopened',true,true);await r.shape('tail29');await r.report('next')},file,'tail29')
}
async function history(s){
 const file=await flow(s,'keys',async r=>{
 await r.tabs('tool_undo');await r.report('before-enter');await r.key('Enter');await r.report('undo')
 await r.tabs('tool_redo');await r.report('before-space');await r.key('Space');await r.report('redo')
 await r.shape('dot91');await r.report('circle');await r.key('ArrowRight');await r.report('right',true,true)
 await r.button('#tool_undo');await r.report('move-undo')
 await r.button('#tool_redo');await r.report('move-redo',true,true)
 return r.save()})
 if(file)await flow(s,'keys-open',async r=>{await r.report('reopened')},file,'dot91')
}
run(async()=>{for(const s of screens){await shortest(s);if(!process.env.SHORT)await history(s)}})
