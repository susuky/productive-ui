const {base,dest,wait,path,session}=require('./common.cjs')
function ui(x) {
 const {alias:a,mobile,act,page,button,loc,key,record,snap,download}=x
 const A=verb=>loc('[data-act="'+verb+'"]:visible,[data-action="'+verb+'"]:visible')
 const dialog=loc('dialog[open]')
 const row=id=>loc('button:visible').filter({hasText:id}).first()
 const input=loc('dialog[open] input[type=text]')
 const event=async n=>act(A('event').filter({hasText:new RegExp('\\b'+n+' m Freestyle')}))
 const edit=async id=>act(row(id),'Edit '+id)
 async function type(v){if(mobile)await act(input);record('type',{field:'Seed time',value:v});await input.fill(v);await wait(120)}
 const save=async()=>act(loc('dialog[open] button[type=submit]'))
 const scratch=async()=>act(dialog.getByRole('button',{name:'Scratch',exact:true}))
 async function swap(i='S003',j='S011'){
   if(a==='Y27'){await edit(i);await act(A('moveEntry'))}
   else if(a==='Y26'){await act(A('swap'));await act(row(i),'Swap from '+i)}
   else await act(A('move').and(loc('[aria-label*="'+i+'"]')),'Swap from '+i)
   await act(row(j),'Swap to '+j)
   if(await dialog.count()){record('swap-confirmation',{text:await dialog.innerText()});await act(dialog.getByRole('button',{name:/Confirm|Swap lanes|^Swap$/}).last())}
 }
 async function fileEntry(action){
  if(a==='Y27'){await act(A('files'));if(action==='import')await act(A('import'))}
  else {if(a==='Y06'&&mobile)await act(A('files'));await act(A(a==='Y16'&&action==='import'?'open':action))}
 }
 async function exportFile(ext,name){
  await fileEntry('export')
  const file=await download(A(ext),name+'.'+ext)
  if(await dialog.count())await act(dialog.locator('[aria-label=Close]'))
  return file
 }
 async function receive(file){
  let chooser=page.waitForEvent('filechooser',{timeout:5000}).catch(()=>null)
  await fileEntry('import')
  if(a!=='Y27')await act(a==='Y26'?loc('label.file-picker'):loc('input[type=file]'))
  const f=await chooser
  if(!f)throw Error('file chooser not found')
  record('filechooser',{file:path.relative(dest,file)})
  await f.setFiles(file)
  await wait(350)
  record('confirm-import',{text:await dialog.innerText()})
  await act(dialog.getByRole('button',{name:/Open meet|Import|Replace|Continue/}).last())
  await wait(320)
 }
 const undo=async()=>act(A('undo'))
 return {...x,A,dialog,row,input,event,edit,type,save,scratch,swap,fileEntry,exportFile,receive,undo}
}
module.exports=ui

