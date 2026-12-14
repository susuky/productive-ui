const {run}=require('./h.cjs')
run('after',async({fresh,w,log})=>{
 for(const [mod,key] of [['Control','y'],['Control','Shift+z'],['Meta','y'],['Meta','Shift+z']]){
  const name=mod+'_'+key.replace('+','-')
  const {p,state,pick,click,k,cdp,shot,save,close}=await fresh()
  const edit=async()=>{await click('#tool_text');await pick('captain');await k.press('End')}
  await edit();await cdp.send('Input.imeSetComposition',{text:'ㄏㄞˇ',selectionStart:3,selectionEnd:3});await cdp.send('Input.insertText',{text:'海'});await state(name+' commit')
  await k.press(mod+'+z');await state(name+' undo');await edit();await state(name+' refocus')
  await k.press(mod+'+'+key);await state(name+' redo');await shot(name+'-redo')
  await k.type('17');await state(name+' typed');await shot(name+'-typed')
  const f=await save(name);await close()
  const r=await fresh(f);await r.state(name+' reopen');await r.click('#tool_text');await r.pick('captain');await r.k.press('End');await r.k.type('17');await r.state(name+' again');await r.close()
 }
})
