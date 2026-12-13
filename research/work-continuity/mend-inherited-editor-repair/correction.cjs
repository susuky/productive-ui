const {run,edit,jot,saveS,saveN,start,field,note,dlg,openN,download,shared,expected,check,log,hold,undo,allchecks}=require('./helpers.cjs')
run(async via=>{
 const cases=['session','handover'].map(side=>[side,async(a,n,c)=>{
  const [b,z]=await Promise.all([via.page(c),via.page(c)])
  const base=await download(z,n+'-original')
  const final='FINAL / 已完成'
  if(side==='session')await edit(a,'12:38',hold);else await jot(a,hold)
  const target=side==='session'?field(a):note(a)
  for(const value of [hold,final]){
   if(side==='session'){await jot(b,value);await saveN(b)}
   else {await edit(b,undefined,value);await saveS(b)}
   await dlg(b).waitFor({state:'hidden'})
  }
  const ready=await download(z,n+'-before-retype')
  check(n+'-settled',shared(ready),expected(base,[{notes:hold},{notes:final}],side==='session'?{start:'12:38'}:undefined))
  check(n+'-current-field',await target.inputValue(),final)
  await target.fill(hold)
  if(side==='session')await saveS(a);else await saveN(a)
  await dlg(a).waitFor({state:'hidden'})
  const saved=await download(z,n+'-saved')
  const patch=side==='session'?{start:'12:38',notes:hold}:{notes:hold}
  check(n+'-explicit-correction',shared(saved),expected(base,[{notes:hold},{notes:final},patch]))
  await undo(z)
  check(n+'-undo',shared(await download(z,n+'-undo')),expected(base,[{notes:hold},{notes:final}]))
 }])
 await allchecks(via,cases,1)
})
