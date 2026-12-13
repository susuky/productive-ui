const {main,aliases,aria,shot,fs,write,file,settings,ready}=require('./common.cjs')
const {role,act,btn,field,edit,set,report,choose}=require('./actions.cjs')
const {download,importFile,record,dialogs,fail}=require('./io.cjs')
main(async({open})=>{for(let a of aliases){
 let v=[390,640],p=await open(a,v),step='start',state={}
 try {
  dialogs(p,a)
  await edit(p,a)
  await record(p,a,'work-edited')
  step='correct'
  await set(p,'X',112)
  if(await field(p,'X').evaluate(e=>e===document.activeElement))await field(p,'Printed date').tap()
  await act(p,btn(p,'Undo'))
  state.corrected=await report(p)
  await record(p,a,'work-corrected')
  step='save'
  await act(p,btn(p,'Save'))
  await record(p,a,'work-saved')
  let ctx=p.context()
  await p.close();p=await open(a,v,ctx);dialogs(p,a)
  await record(p,a,'work-reopened')
  state.reopened=await report(p)
  step='export'
  await download(p,a,'work-front.svg')
  await download(p,a,'work.json')
  await act(p,btn(p,'Spare'))
  await record(p,a,'work-spare')
  await download(p,a,'work-spare.svg')
  await ctx.close()
  step='transfer'
  p=await open(a,[320,568]);dialogs(p,a)
  await importFile(p,a,'work.json')
  let s=await record(p,a,'work-imported')
  state.imported=await report(p)
  console.log(a,'undo',state.corrected.X.value,'reopen',state.reopened.Text.value,'import',s.split('\n').filter(l=>l.includes('team B')||l.includes('dialog')||l.includes('Replace')||l.includes('Imported')).join(' '))
  await download(p,a,'work-after-transfer.json')
  await act(p,btn(p,'Spare'))
  await record(p,a,'work-imported-spare')
 }catch(e){await fail(p,a,'ordinary-'+step,e)}
 finally{write(file(a,'work.json.log'),state);await p.context().close()}
}})
