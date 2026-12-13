const {run,edit,jot,saveS,saveN,discard,field,note,dlg,download,shared,expected,check,hold,undo,allchecks}=require('./helpers.cjs')
run(async via=>{
 const cases=['session','handover'].map(side=>[side,async(a,n,c)=>{
  const [b,z]=await Promise.all([via.page(c),via.page(c)])
  const base=await download(z,n+'-original')
  const final='FINAL / 已完成',other='另一份內容 7\n café '
  const target=side==='session'?field:note
  const open=side==='session'?p=>edit(p):p=>jot(p)
  const save=side==='session'?saveS:saveN
  for(const text of [hold,final]){
   await jot(b,text);await saveN(b);await dlg(b).waitFor({state:'hidden'})
  }
  const history=[{notes:hold},{notes:final}]
  check(n+'-base-is-final',shared(await download(z,n+'-base')),expected(base,history))
  await open(a)
  if(!await target(a).isVisible())await a.locator('#session-details summary').click()
  check(n+'-opened-on-final',await target(a).inputValue(),final)
  await target(a).fill(hold)
  const draft=t=>side==='session'?expected(base,history,{notes:t}):expected(base,history,undefined,t)
  check(n+'-explicit',shared(await download(z,n+'-typed')),draft(hold))
  await open(b);check(n+'-resumed',await target(b).inputValue(),hold)
  await target(b).fill(other)
  check(n+'-replaced',shared(await download(z,n+'-other')),draft(other))
  await discard(b);await dlg(b).waitFor({state:'hidden'})
  check(n+'-after-discard',shared(await download(z,n+'-withdrawn')),expected(base,history))
  check(n+'-explicit-still-visible',await target(a).inputValue(),hold)
  await save(a);await dlg(a).waitFor({state:'hidden'})
  check(n+'-explicit-saved',shared(await download(z,n+'-saved')),expected(base,[...history,{notes:hold}]))
  await undo(z);check(n+'-undo-to-final',shared(await download(z,n+'-undo')),expected(base,history))
 }])
 await allchecks(via,cases,1)
})
