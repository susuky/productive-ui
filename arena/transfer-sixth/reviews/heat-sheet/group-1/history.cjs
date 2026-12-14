const {chromium,base,dest,aliases,sizes,wait,write,fs,path,session}=require('./functional-driver.cjs')
const ui=require('./ui.cjs')
;(async()=>{
 const b=await chromium.launch({headless:true})
 try{for(const a of aliases){
  const folder=path.join(dest,'history',a),log=[]
  const x=ui(await session(b,a,sizes[0],folder,log,'imported-history'))
  x.keyboardMode(false)
  try{
   await x.receive(path.join(dest,'functional',a,'1440x900','H09-handoff.json'))
   await x.snap('immediate')
   const undo=x.A('undo');const enabled=await undo.isEnabled()
   x.record('undo-state',{enabled,title:await undo.getAttribute('title')})
   console.log(a,enabled,await undo.getAttribute('title'))
   if(enabled){
    await x.undo()
    await x.snap('one-undo')
    await x.exportFile('json','after-undo')
    const redo=x.A('redo')
    if(await redo.count()&&await redo.isEnabled()){
     await x.act(redo)
     await x.snap('one-redo')
     await x.exportFile('json','after-redo')
    }
   }
  }catch(err){x.record('first-blocked',{error:err.stack});await x.snap('history-blocked');console.log(a,err.stack)}
  finally{await x.context.close()}
 }}finally{await b.close()}
})()
