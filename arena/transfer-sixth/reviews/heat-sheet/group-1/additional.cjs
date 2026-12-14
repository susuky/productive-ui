const {chromium,base,dest,aliases,sizes,wait,write,fs,path,session}=require('./functional-driver.cjs')
const ui=require('./ui.cjs')
async function check(b,a,v,folder){
 const log=[],out=path.join(dest,folder,a,v.join('x'))
 const start=async(tag,context)=>{const view=ui(await session(b,a,v,out,log,tag,context));view.keyboardMode(false);return view}
 let x=await start('unsubmitted-edit')
 const editRead=async(tag)=>{
  if(!await x.input.isVisible())await x.edit('S007')
  const value=await x.input.inputValue()
  x.record('draft-read',{tag,value})
  await x.snap(tag)
  if(x.mobile)await x.act(x.dialog.locator('[aria-label=Close]'));else await x.key('Escape')
  await wait(250)
 }
 try{
  await x.edit('S007')
  await x.type('00:31.86')
  await wait(450)
  await x.snap('before-close')
  await x.page.close()
  x=await start('unfinished-reopen',x.context)
  await x.snap('local-start')
  await editRead('local-draft')
  const file=await x.exportFile('json','draft-export')
  await x.context.close()
  x=await start('draft-receiver')
  await x.receive(file)
  await x.snap('receiver-start')
  await editRead('received-draft')
 }catch(e){x.record('first-blocked',{error:e.stack});await x.snap('draft-blocked');console.log(a,v,e.stack)}
 finally{await x.context.close()}
 if(a!=='Y16'){
  x=await start('csv-receiver')
  try{
   await x.receive(path.join(dest,'functional',a,v.join('x'),'H11-meet.csv'))
   await x.snap('csv-open')
   await x.exportFile('json','reopened-csv')
   await x.edit('S003');await x.type('00:34.21');await x.save()
   await x.exportFile('json','csv-edit')
   await x.undo()
   await x.exportFile('json','csv-undo')
  }catch(e){x.record('first-blocked',{error:e.stack});await x.snap('csv-blocked');console.log(a,v,e.stack)}
  finally{await x.context.close()}
 }
 console.log(a,v[0],log.filter(r=>r.type==='draft-read').map(r=>[r.tag,r.value]),'done')
}
;(async()=>{
 const browser=await chromium.launch({headless:true})
 try{for(const a of aliases)await Promise.all(sizes.map(v=>check(browser,a,v,process.argv[2]||'additional')))}
 finally{await browser.close()}
})()
