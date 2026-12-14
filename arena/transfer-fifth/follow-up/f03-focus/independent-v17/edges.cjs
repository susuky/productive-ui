const {run,original}=require('./h.cjs')
const cases=[
 ['w','rect_width','0.43mm','ArrowDown','Tab'],['h','rect_height','0.55pt','downButton','outside'],
 ['zero','rect_width','0','Enter'],['tiny','rect_height','0.41px','Tab'],
 ['radlo','rect_rx','0.413','ArrowDown','Enter'],['radhi','rect_rx','999.63','upButton','outside'],
 ['radius','rect_rx','0.41mm','Enter'],['px','rect_rx','7px','Tab'],['rpc','rect_rx','3.25%','outside'],
 ['radmin','rect_rx','0.41px','ArrowDown','Tab'],['radmax','rect_rx','999.87px','upButton','Enter'],
 ['stroke','stroke_width','98.63','upButton','Tab'],['angle','angle','177.5','ArrowUp','outside']
]
run(process.env.ORIG?'oldEdges':'edges',async({fresh,w,log})=>{
 for(const [id,field,v,key,finish] of cases){
  if(process.env.ORIG&&!['radius','px','rpc','radmin','radmax','h'].includes(id))continue
  const e=await fresh('coast.svg','quay',process.env.ORIG?original:undefined),{state,click,pick,k,shot,save,cycle,draft}=e
  await pick('quay');const before=await state(id+' start')
  await draft(field,v);await state(id+' draft',{v,key,field,finish})
  const act=async key=>{if(key==='outside')await pick('cliff');else if(key.endsWith('Button'))await click('#'+field+' #'+key);else await k.press(key)}
  await act(key);const first=await state(id+' commit')
  if(finish)await act(finish)
  const last=await state(id+' end');if(last.h[0]>before.h[0])await cycle(id)
  await shot(id);const f=await save(id);await e.close()
  const r=await fresh(f,'cliff');await r.state(id+' reopen');await r.pick('cliff');await r.k.press('ArrowLeft');await r.state(id+' continue');await r.close()
 }
})
