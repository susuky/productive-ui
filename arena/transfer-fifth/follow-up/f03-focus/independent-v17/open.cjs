const {run,path}=require('./h.cjs')
run('open',async({fresh,w,log})=>{
 const e=await fresh(null),{state,click,pick,p,k,shot,save,cycle}=e
 const open=async(file,first)=>{if(!(await p.locator('#tool_open').isVisible()))await click('#main_button');const choice=p.waitForEvent('filechooser');await click('#tool_open');await(await choice).setFiles(file?[path.resolve(file)]:[]);if(file)await p.locator('#svgcontent #'+first).waitFor();await e.settle()}
 await state('blank')
 await open('coast.svg','quay');await state('opened A');await shot('a')
 await click('#tool_undo');await state('blank restored');await save('blank','#tool_save')
 await click('#tool_redo');await state('redo A');await save('a1')
 await pick('quay');await k.press('ArrowRight');await state('moved A');await open(null);await state('cancel');await shot('cancel');await k.press('Escape')
 await open('bay.svg','beak');await state('open B');await shot('b')
 await click('#tool_undo');await state('A restored');await shot('a2');const a=await save('a2','#tool_save')
 await click('#tool_redo');await state('B restored');await shot('b2');const b=await save('b2')
 await click('#tool_undo');await state('A again');await save('a3')
 await click('#tool_redo');await state('B again');await save('b3','#tool_save');await e.close()
 for(const [file,id] of [[a,'quay'],[b,'beak']]){
  const r=await fresh(file,id);await r.state('reopened '+id);await r.pick(id);await r.k.press('ArrowDown');await r.state('resume '+id);await r.cycle('resume '+id);await r.save('resumed-'+id);await r.close()
 }
})
