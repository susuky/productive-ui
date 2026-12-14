const {run}=require('./h.cjs')
run('probe',async({fresh,log,w})=>{
 const {draft,state,p,k,click,pick,shot,cycle,save}=await fresh();await pick('quay');await state('initial');
 for(const [s,n,key] of [['rect_width','0.37px','ArrowDown'],['rect_rx','999.62px','upButton'],['selected_x','-3.3pt','ArrowUp'],['rect_height','0.21mm','downButton']]){
  await draft(s,n);await state('draft '+s)
  if(key.includes('Button'))await click('#'+s+' #'+key);else await k.press(key)
  await state(key+s);await k.press('Tab');await state('tab '+s);await cycle(s);await pick('quay')
 }
 await shot('last');await save('out')
})
