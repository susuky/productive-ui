const {run,btn,assert,shared,edit,jot,saveN,saveS,xS,xN,start,note,dlg,undo,files,download,wait,check,log,allchecks,hold,openS,openN,press,dest,loadFile}=require('./helpers.cjs')
run(async via=>{
 const c=await via.context(),p=await via.page(c),base=await download(p,'base')
 await jot(p,hold);await saveN(p);await dlg(p).waitFor({state:'hidden'})
 await btn(p,/^Overlaps/).click();await p.getByRole('combobox').selectOption('p4')
 const imported=await download(p,'imported');await c.close()
 const cases=[]
 for(let i=0;i<6;i++){
  cases.push(['open-reload-'+i,async(a,n,ctx)=>{
   await files(a);const cc=a.waitForEvent('filechooser');await press(a,'Open workspace…');await(await cc).setFiles(dest('imported.json'))
   await press(a,'Open workspace');await a.reload()
   check(n,await download(a,n+'-after'),imported)
  }])
  cases.push(['title-enter-'+i,async(a,n,ctx)=>{
   await edit(a);await a.locator('#session-details summary').click()
   await a.locator('#title').fill('   New bench title   ');await btn(a,'Save').focus();await a.keyboard.press('Enter');await dlg(a).waitFor({state:'hidden'})
   const expected=structuredClone(base);expected.history.push(structuredClone(expected.sessions));expected.sessions[3].title='New bench title'
   check(n,await download(a,n+'-after'),expected)
  }])
  cases.push(['undo-reload-'+i,async(a,n,ctx)=>{
   await jot(a,hold);await saveN(a);await dlg(a).waitFor({state:'hidden'})
   await undo(a);await a.reload();check(n,await download(a,n+'-after'),base)
  }])
 }
 await allchecks(via,cases,2)
})
