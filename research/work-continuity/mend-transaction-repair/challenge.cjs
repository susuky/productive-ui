const {run,btn,assert,shared,edit,jot,saveN,saveS,xS,xN,start,note,dlg,undo,files,download,wait,check,log,allchecks,hold,openS,openN,press,dest,loadFile}=require('./helpers.cjs')
run(async via=>{
const c=await via.context(),basePage=await via.page(c),base=await download(basePage,'base'),s4=base.sessions[3]
await jot(basePage,'Imported')
await saveN(basePage)
await dlg(basePage).waitFor({state:'hidden'})
await btn(basePage,/^Edit notes for Last fixes/).click()
await note(basePage).fill('  轉移後草稿\n café  ')
await xN(basePage)
const imported=await download(basePage,'imported')
await c.close()
const change=(rows,id,fields)=>rows.map(r=>r.id===id?{...r,...fields}:r)
const patch=(w,id,fields)=>({...w,history:[...w.history,w.sessions],sessions:change(w.sessions,id,fields)})
const merge=(one,two,file)=>{
const first=file.history.at(-1),a=patch(base,...one),b=patch(base,...two)
return JSON.stringify(first)===JSON.stringify(a.sessions)?patch(a,...two):patch(b,...one)}
const commit=async(a,b,la='Save',lb='Save note')=>{
 const coords=await Promise.all([btn(a,la),btn(b,lb)].map(async t=>{const r=await t.boundingBox();return [r.x+r.width/2,r.y+r.height/2]}))
 await Promise.all([a,b].map((p,i)=>p.mouse.move(...coords[i])))
 await Promise.all([a,b].map((p,i)=>p.mouse.click(...coords[i])))
}
const cases=[]
for(const mode of ['reload','close','close-all','double-undo','assignment','assignment-twice','import','two-drafts'])for(let i=0;i<3;i++){
 const n=mode+'-'+i
 cases.push([n,async(a,n,ctx)=>{
 const [b,z]=await Promise.all([via.page(ctx),via.page(ctx)])
 const when='12:3'+(i+4),text='  同時點擊 '+i+'\n  café  '
 if(mode==='two-drafts'){
   await Promise.all([openN(a).click(),btn(b,/^Edit notes for Lamps/).click()])
   await Promise.all([note(a).fill(text),note(b).fill(hold)])
   await Promise.all([xN(a),b.keyboard.press('Escape')])
   await Promise.all([a,b].map(p=>dlg(p).waitFor({state:'hidden'})))
   const current=await download(z,n+'-drafts')
   check(n+'-both',{...current,noteDrafts:current.noteDrafts.sort()}, {...base,noteDrafts:[['s4',text],['s5',hold]]})
   await Promise.all([openN(a).click(),btn(b,/^Edit notes for Lamps/).click()])
   await commit(a,b,'Discard','Save note');await Promise.all([a,b].map(p=>dlg(p).waitFor({state:'hidden'})))
   check(n+'-saved',await download(z,n+'-after'),patch(base,'s5',{notes:hold}))
   return
 }
 if(mode==='import'){
   await files(a);const cc=a.waitForEvent('filechooser');await press(a,'Open workspace…');await(await cc).setFiles(dest('imported.json'));await btn(a,'Open workspace').waitFor()
   await btn(b,/^Edit notes for Lamps/).click();await note(b).fill(text)
   await commit(a,b,'Open workspace');await Promise.all([a,b].map(p=>dlg(p).waitFor({state:'hidden'})))
   const w=await download(z,n+'-result')
   check(n+'-whole',w,w.history.length===imported.history.length?imported:patch(imported,'s5',{notes:text}))
   return
 }
 let one=['s4',{start:when}],two=['s4',{notes:text}]
 if(mode.startsWith('assignment')){
  const open=async p=>btn(p,/^Resolve Priya/).first().click()
  await open(a);one=['s2',{volunteers:['p3']}]
  if(mode==='assignment'){await btn(b,/^Edit notes for Clothes/).click();await note(b).fill(text);two=['s2',{notes:text}]}
  else await open(b)
  await commit(a,b,'Save assignment',mode==='assignment'?'Save note':'Save assignment')
 }else{
   await Promise.all([edit(a,when),jot(b,text)]);await btn(z,'Resume 2 drafts').waitFor();await commit(a,b)
 }
 let observer=z
 if(mode==='reload')await Promise.all([a,b].map(p=>p.reload()))
 else if(mode==='close'||mode==='close-all'){
   if(mode==='close-all')await z.close()
   await Promise.all([a,b].map(p=>p.close()))
   if(mode==='close-all')observer=await via.page(ctx)
 }else await Promise.all([a,b].map(p=>dlg(p).waitFor({state:'hidden'})))
 const w=await download(observer,n+'-saved')
 check(n+'-full',w,mode==='assignment-twice'?patch(base,...one):merge(one,two,w))
 if(mode==='double-undo'){
   await commit(a,b,'Undo last change','Undo last change')
   check(n+'-undone',await download(z,n+'-restored'),base)
 }
 const left=await observer.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('mend-saturday-plan-v1-pending-')))
 check(n+'-cleared',left,[])
 }])
}
cases.push(['trim',async(a,n,ctx)=>{
 await edit(a);await a.locator('#session-details summary').click()
 await a.locator('#title').fill('   New bench title   ');await saveS(a);await dlg(a).waitFor({state:'hidden'})
 check(n+'-saved',await download(a,n+'-saved'),patch(base,'s4',{title:'New bench title'}))
}])
await allchecks(via,cases,2)
})
