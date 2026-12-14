const {run}=require('./h.cjs'),{pal}=require('./palette.cjs')
run('mixed',async({fresh,log,w})=>{
 const file=(process.env.OUT||'raw')+'/pal1440/colors.json',blue='#216FA6'
 for(const mode of ['multi','shift','single']){
  const e=await fresh(),{state,click,pick,p,k,shot,tap,save,cycle}=e,{panel,paint,imp}=pal(e)
  await imp(file);await state(mode+' imported')
  if(mode==='multi')await click('#palette-multi')
  if(mode==='single')await pick('jetty')
  else{
   const taps=['quay','lamp','pier','cliff','deck','gates','cliff','deck','jetty','cliff','quay']
   for(const [i,id] of taps.entries()){
    await pick(id, mode==='shift' && i!==0, id==='deck'?{x:30,y:19}:undefined)
    await state(mode+' '+i+' '+id)
    if(i===6){await paint('#E6C271');await state(mode+' excluded');await shot(mode+'-excluded')}
   }
  }
  await state(mode+' before');await paint(blue);await state(mode+' fill');await shot(mode+'-applied');await cycle(mode+' fill');await panel(false);await shot(mode+'-view')
  const f=await save(mode);await e.close()
  const r=await fresh(f);await r.state(mode+' reopen');await r.shot(mode+'-reopen');await r.pick('jetty');await r.k.press('ArrowRight');await r.state(mode+' resumed');await r.cycle(mode+' resumed');await r.close()
 }
})
