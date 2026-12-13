const {common}=require('./harness.cjs'),ui=require('./edit.cjs')
common(async env=>{
 const {a,btn,press,role,wait,shot,snap}=env,{row,editTime,scratch}=ui(env)
 await editTime('S001','00:31.95',false)
 await shot('dialog','phone')
 await press(btn('Save time'));await wait(240)
 await scratch()
 await shot('scratch','phone')
 if(a==='Q08')await press(btn(/Move or swap .*S003/))
 else if(a==='Q10'){await press(row('S003'));await press(btn('Move / swap'))}
 else{await press(btn('Swap lanes'));await press(btn(/^Select .*S003/))}
 await shot('choose','phone')
},{run:'phone',dims:[[320,480]]})
