function ui(env){
 const {a,p,btn,role,wait,press,snap,log,replace,mobile,keys}=env
 const row=s=>btn(new RegExp(a==='Q03'?'^Edit [A-Z][a-z]+ [a-zA-Z]+ · '+s:'^(Edit Heat |[0-9] ).*'+s))
 const editTime=async(s='S001',v='00:31.95',store=true)=>{
  await press(row(s))
  await replace(role('textbox',/Seed time/),v,null)
  if(store)await press(btn('Save time'))
  await wait(190)
 }
 const scratch=async()=>{await press(row('S006')); await press(btn('Scratch'));await wait(210)}
 const swap=async()=>{
  if(a==='Q08'){await press(btn(/Move or swap .*S003/));await wait(240);log('choose', (await snap()).split('\n').filter(l=>/S001|Mila|dialog|swap lanes/i.test(l)));await press(row('S001'))}
  else if(a==='Q10'){await press(row('S003'));await press(btn('Move / swap'));await press(role('dialog').getByRole('button',{name:/S001/}))}
  else {await press(btn('Swap lanes'));await press(btn(/^Select .*S003/));log('choose',(await snap()).split('\n').filter(l=>/S001/.test(l)));await press(btn(/^(Select |Move to |Swap with ).*S001/))}
 }
 const print=async(stage)=>log(stage,(await snap()).split('\n').filter(l=>/S001|S006|S003|dialog|scratch|swap .*(with|and)|status/i.test(l)).join('\n'))
 return {row,editTime,scratch,swap,print}
}
module.exports=ui
