const {run,original}=require('./h.cjs')
run(process.env.ORIG?'upstream':'corners',async({fresh,log,w})=>{
 const e=await fresh('coast.svg','quay',process.env.ORIG?original:undefined)
 const {draft,state,p,k,click,pick,shot,cycle,save}=e
 await pick('quay');await state('start')
 for(const [v,key] of [['999.67px','upButton'],['999.51px','ArrowUp'],['999.46','ArrowUp'],['999.39','upButton'],['0.32px','downButton'],['0.23','ArrowDown'],['3.5px','Enter'],['2.1mm','ArrowUp'],['2.65mm','Enter'],['9.21','Enter'],['0','Enter']]){
  await draft('rect_rx',v);const prior=await state('draft '+v)
  if(key.endsWith('Button')) await click('#rect_rx #'+key);else await k.press(key)
  const after=await state(key+' '+v)
  if(v==='999.67px'){await shot('first');if(!process.env.ORIG){await save('first');await pick('quay')}}
  if(after.h[0]>prior.h[0]){await cycle(v);await pick('quay')}
 }
 const file=await save('zero');await e.close()
 const r=await fresh(file);await r.state('reopened');await r.pick('quay');await r.k.press('ArrowRight');await r.state('nudge')
})
