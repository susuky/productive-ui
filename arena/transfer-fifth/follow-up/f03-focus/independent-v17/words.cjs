const {run}=require('./h.cjs')
run('words',async({fresh,w,log})=>{
 const e=await fresh(),{state,click,pick,p,k,shot,cdp,tap,save,cycle}=e
 const ime=async(s)=>await cdp.send('Input.imeSetComposition',{text:s,selectionStart:s.length,selectionEnd:s.length})
 const confirm=async(t)=>cdp.send('Input.insertText',{text:t})
 const hist=async(title,keys)=>{for(const key of keys){await k.press(key);await state(title+' '+key)}}
 const edit=async()=>{await click('#tool_text');await pick('captain')}
 await edit();await state('captain');await k.press('End');await k.type('2468Plot');await state('fast');await k.press('Home');await k.press('ArrowRight');await k.press('ArrowRight');await k.type('X');await state('insert');await k.press('Backspace');await state('back')
 await k.press('End');await ime('ㄍ');await ime('ㄍㄤ');await state('preedit');await ime('');await state('cancel')
 await ime('ㄍㄤ');await confirm('港');await state('gang');await ime('ㄅ');await ime('ㄅㄟˇ');await confirm('北');await state('bei');await shot('bei')
 await hist('input',['Control+z','Control+z','Control+y','Control+Shift+z'])
 await k.press('Escape');await state('exit');await hist('canvas',['Control+z','Control+z','Control+Shift+z','Control+y'])
 await edit();await k.press('End');await ime('ㄕ');await confirm('市');await state('shi');await cycle('toolbar')
 await click('#tool_text');await tap(81,194);await k.type('buoy17');await state('new');await ime('ㄧㄝˋ');await confirm('夜');await state('newIME');await hist('newIME',['Control+z','Control+y']);await k.press('Escape');await state('newExit');await cycle('newToolbar');await shot('new')
 const file=await save('letter');await e.close()
 const r=await fresh(file);await r.state('reopened');await r.click('#tool_text');await r.pick('captain');await r.k.press('Home');await r.k.type('U');await r.state('resumed');await r.cycle('resumed')
})
