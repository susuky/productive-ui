const {run,original}=require('./h.cjs')
run('resume',async({fresh,w,log})=>{
 const e=await fresh(),{state,pick,click,k,cdp,shot,save}=e
 const edit=async()=>{await click('#tool_text');await pick('captain');await k.press('End')}
 await edit();await cdp.send('Input.imeSetComposition',{text:'ㄏㄞˇ',selectionStart:3,selectionEnd:3});await cdp.send('Input.insertText',{text:'海'});await state('commit')
 await k.press('Control+z');await edit();await k.press('Control+y');await state('redo in text')
 await k.type('17');await state('type after redo');await shot('typed');await click('#tool_select');await state('leave')
 await pick('quay');await e.draft('elem_id','pier_key');await k.press('Enter');await pick('cliff');await k.press('ArrowRight');await state('rename enter')
 await pick('pier_key');await e.draft('elem_class','safe_area');await k.press('Tab');await pick('cliff');await k.press('ArrowDown');await state('class tab')
 await pick('pier_key');await e.draft('selected_x','11.75');await k.press('Enter');await pick('cliff');await k.press('ArrowRight');await state('coord enter')
 await edit();await k.type('Fast');await state('type resumed');await save('resume');await e.close()
 const file=(process.env.OUT||'raw')+'/oldEdges'+w+'/px.svg',r=await fresh(file)
 await r.state('upstream reopened')
 for(const [id,span] of [['tide','fall'],['wharf','pier']]){
  await r.click('#tool_text');await r.pick(span);await r.state(id+' start')
  for(const key of ['Home','ArrowRight','End','ArrowLeft'])await r.k.press(key)
  await r.state(id+' nav');await r.k.type('X');await r.state(id+' edit');await r.cycle(id+' edit');await r.click('#tool_undo')
 }
 await r.shot('classic')
})
