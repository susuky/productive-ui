const {file,fixture,edit}=require('./runner.cjs')
function ui(x) {
 const {page:p,phone,stable,events,snap}=x
 const role=(kind,name)=>p.getByRole(kind,{name,exact:typeof name==='string'})
 const button=name=>role('button',name)
 const note=role('textbox','備註')
 async function keyTo(loc){
  const start=await loc.count()
  if(start!==1)throw Error('Keyboard focus target count '+start+' '+loc)
  let times=0
  while(!await loc.evaluate(el=>el===document.activeElement)){
   if(++times>42)throw Error('Keyboard focus '+loc)
   await p.keyboard.press('Tab')
  }
  events.push({to:loc.toString(),tabs:times})
 }
 async function use(loc){
  if(phone){events.push({tap:loc.toString(),at:await loc.boundingBox()});await loc.tap()}
  else{await keyTo(loc);await p.keyboard.press('Enter')}
 }
 async function receive(from=fixture){
  const [choose]=await Promise.all([p.waitForEvent('filechooser'),use(button(/^匯入/))]);await choose.setFiles(from);await stable()
  const conf=button(/^(確認匯入|確定匯入|取代|確認|確定)$/)
  if(await conf.count()===1){await use(conf);await stable()}
 }
 async function change(status,text) {
  if(phone){await use(role('group','巡檢狀態').getByText(status,{exact:true}));await use(note)}
  else{
   const radio=role('radio',status)
   await keyTo(p.getByRole('radio',{checked:true}))
   for(let i=0;i<3&&!await radio.isChecked();i++)await p.keyboard.press('ArrowRight')
   await keyTo(note)
  }
  await p.keyboard.press('Control+a');await p.keyboard.insertText(text);await use(button('儲存'));await stable()
 }
 async function download(dest){
  const [dl]=await Promise.all([p.waitForEvent('download'),use(button(/^匯出/))]);await dl.saveAs(file(dest))
  events.push({download:dl.suggestedFilename(),dest})
 }
 return {role,button,note,keyTo,use,receive,change,download}
}
module.exports=ui
