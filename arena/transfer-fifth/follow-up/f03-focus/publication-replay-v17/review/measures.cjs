const {run}=require('./h.cjs')
run('measures',async({fresh,w,log})=>{
 const e=await fresh(),{state,click,pick,p,k,shot,save,cycle,draft}=e
 const plan=[
 ['selected_x','3.68mm','Enter','typed'], ['selected_y','1.77cm','Tab','whole'],
 ['rect_width','0.412in','other','paste'], ['rect_height','17.25pt','Enter','typed'],
 ['rect_width','2.73pc','Tab','typed'], ['rect_height','21.7%','other','whole'],
 ['selected_y','7.9%','Enter','paste'], ['selected_x','9.35%','Tab','typed'],
 ['selected_x','12.545px','Enter','typed'],['rect_width','3.617mm','ArrowUp','typed'],['rect_height','2.245pc','downButton','whole'],
 ['selected_x','-4.73px','ArrowDown','typed'],['selected_y','-0.13cm','upButton','typed'],
 ['rect_width','67.53px','Escape','typed'],['rect_height','-5.4mm','Tab','typed'],
 ['rect_width','-4','Enter','typed'],['rect_height','-.42','downButton','typed'],['rect_width','-2.75','ArrowUp','typed']]
 await pick('quay');await state('initial')
 for(const [field,v,action,method] of plan){
  if(method==='paste'){
   await draft(field,v);await k.press('Control+a');await k.press('Control+c');await k.press('Escape')
   await state('copy '+v)
  }
  await draft(field,v,method);const before=await state('draft '+v,{field,method,action})
  if(action==='other')await pick('cliff')
  else if(action.endsWith('Button'))await click('#'+field+' #'+action)
  else await k.press(action)
  let a=await state('act '+v)
  if(action.endsWith('Button')||action.startsWith('Arrow')){
   if(action==='ArrowDown'||action==='upButton')await pick('cliff')
   else await k.press('Enter')
   a=await state('leave '+v)
  }
  if(a.h[0]!==before.h[0])await cycle(v)
  await pick('quay')
  if(['9.35%','-0.13cm'].includes(v)){await save('step'+plan.findIndex(y=>v===y[1]));await pick('quay')}
 }
 await shot('result');await save('final','#tool_save');await e.close()
 for(const name of ['step7','step12','final']){
  const r=await fresh(e.p?process.env.OUT?process.env.OUT+'/measures'+w+'/'+name+'.svg':'raw/measures'+w+'/'+name+'.svg':'coast.svg')
  await r.state('reopened '+name);await r.pick('quay');await r.k.press('ArrowRight');await r.state('resumed '+name);await r.close()
 }
})
