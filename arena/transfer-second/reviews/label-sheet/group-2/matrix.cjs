const {main,aliases,aria,shot,fs,write,file,settings,ready,read}=require('./common.cjs')
const {role,act,btn,field,edit,set,report,choose,mobile,navigate}=require('./actions.cjs')
const {download,importFile,record,dialogs,fail}=require('./io.cjs')
const {isDeepStrictEqual}=require('node:util')
main(async({open})=>{for(let a of aliases){for(let v of settings.viewports){
 let n='verify-'+v.join('x'),p=await open(a,v),phase='edit',data={}
 try {
  dialogs(p,a)
  await edit(p,a)
  await record(p,a,n+'-commit')
  data.committed=await report(p)
  phase='correction'
  await set(p,'X',112)
  if(mobile(p)&&await field(p,'X').evaluate(e=>e===document.activeElement))await field(p,'Printed date').tap()
  data.wrong=await field(p,'X').inputValue()
  await act(p,btn(p,'Undo'),true)
  data.corrected=await report(p)
  await record(p,a,n+'-corrected')
  phase='download'
  await download(p,a,n+'.json')
  const want=read('../../original/sample.json')
  Object.assign(want.pages[0].stickers[1],{text:'Studio pass · team B',x:111,y:16})
  data.exact=isDeepStrictEqual(want.pages,read(file(a,n+'.json')).pages)
  console.log(a,n,data.committed.Text.value,data.wrong,data.corrected.X.value,data.exact)
 }catch(e){await fail(p,a,n+'-'+phase,e)}
 finally{write(file(a,n+'-results.json'),data);await p.context().close()}
}}})
