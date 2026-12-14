const {run}=require('./h.cjs')
run('redo',async({fresh,w,log})=>{
 const e=await fresh(),{state,pick,click,k,cdp,shot,save}=e
 const edit=async()=>{await click('#tool_text');await pick('captain');await k.press('End')}
 await edit()
 await cdp.send('Input.imeSetComposition',{text:'ㄔㄚˊ',selectionStart:4,selectionEnd:4});await cdp.send('Input.insertText',{text:'潮'});await state('committed')
 for(const mod of ['Control','Meta']){
  for(const key of ['z','y','z','Shift+z']){
   if((await e.p.evaluate(()=>document.activeElement.id))!=='text')await edit()
   await state('before '+mod+'+'+key);await k.press(mod+'+'+key);await state('after '+mod+'+'+key)
  }
  await click('#tool_select');for(const key of ['z','Shift+z','z','y']){await k.press(mod+'+'+key);await state('canvas '+mod+'+'+key)}
 }
 await shot('result');await save('redo')
})
