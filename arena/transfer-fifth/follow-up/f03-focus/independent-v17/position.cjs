const {run}=require('./h.cjs')
run('position',async({fresh,w,log})=>{
 const e=await fresh(),{state,click,pick,p,k,shot,tap,save,cycle,drag,draft}=e
 await state('initial')
 for(const [id,x,y,dx,dy,field,n] of [
 ['code',18,151,8,11,'selected_x','24.5'],['wharf',35,80,6,-2,'selected_y','83'],['tide',126,85,7,4,'selected_x','124']]){
  await tap(x,y);await state(id+' selected');await k.press('ArrowRight');await state(id+' moved');await cycle(id+' key')
  await drag([x+1,y],[x+1+dx,y+dy]);await state(id+' drag');await cycle(id+' drag')
  const t=await state(id+' postdrag');const [cx,cy]=t.items[id].chars[0];await tap(cx+4,cy-6);await state(id+' hit')
  await draft(field,n);await k.press('Enter');await state(id+' property');await cycle(id+' property')
 }
 await shot('layout');const file=await save('layout');await e.close()
 const r=await fresh(file);const opened=await r.state('reopened');await r.shot('reopened')
 for (const id of ['wharf','tide','code']){
  const [x,y]=opened.items[id].chars[0];await r.click('#tool_text');await r.tap(x+4,y-6);await r.state(id+' edit')
  for(const key of ['Home','ArrowRight','ArrowRight','End','ArrowLeft'])await r.k.press(key)
  await r.state(id+' navigate');await r.k.type('P');await r.state(id+' input');await r.cycle(id+' input')
  await r.click('#tool_undo')
 }
 await r.shot('restored');await r.save('restored')
})
