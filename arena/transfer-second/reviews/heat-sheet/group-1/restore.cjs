const {common}=require('./harness.cjs'),ui=require('./edit.cjs')
const RUN=process.env.RUN||'restore'
const fs=require('fs'),path=require('path')
const run=async env=>{
 const {a,b,ctx,base,log}=env
 let p=env.p
 const dir=RUN+'/'+a
 fs.mkdirSync(dir,{recursive:true})
 const snap=()=>p.locator('body').ariaSnapshot(),inner=()=>p.locator('body').innerText()
 const wait=(ms=135)=>p.waitForTimeout(ms)
 const role=(r,name,exact=true)=>p.getByRole(r,{name,exact}),btn=(name,exact=true)=>role('button',name,exact)
 const press=async(l,k='Enter')=>{await l.press(k);await wait()}
 const replace=async(l,v,commit)=>{await l.focus();await p.keyboard.press('Control+a');await p.keyboard.type(v);if(commit)await p.keyboard.press(commit);await wait()}
 const {row,editTime,scratch,swap}=ui({...env,btn,role,press,replace,wait,snap})
 const show=async(stage,img=false)=>{
  await wait(175)
  const s=await snap()
  fs.writeFileSync(dir+'/'+stage+'.txt',s)
  fs.writeFileSync(dir+'/'+stage+'-inner.txt',await inner())
  if(img)await p.screenshot({path:dir+'/'+stage+'.png'})
  log(stage,s.split('\n').filter(x=>/dialog |status:|text: (.*draft|.*saved)|alert:|^  - (paragraph|textbox)/i.test(x)).join(' ').slice(-620))
 }
 const reopen=async(context)=>{
  p=await context.newPage();p.setDefaultTimeout(2750)
  p.on('dialog',async d=>{log('prompt',d.message());await d.accept()})
  await p.goto(base);await p.evaluate(()=>document.fonts.ready);await wait(420)
 }
 const event=n=>press(role('navigation','Events').getByRole('button',{name:new RegExp('(^| )'+n+' m Freestyle')}))
 const undo=()=>press(btn(/^Undo/).first())
 const close=async()=>{if(await role('dialog').count())await press(btn('Close').first());else if(await btn(/Export meet/i).count())await p.keyboard.press('Escape');await wait()}
 const files=async()=>{if(!await btn(/^(Export meet|Meet file · JSON)/i).count())await press(btn(/^Meet file|^Export$/i))}
 const exportFile=async(stage,ext='json')=>{
  await files()
  const trigger=btn(ext==='csv'? /^(Export .*CSV|Entries · CSV)/i:/^(Export meet|Meet file · JSON)/i)
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:3900}),press(trigger)])
  await dl.saveAs(dir+'/'+stage+'.'+ext)
  fs.appendFileSync(dir+'/downloads.txt',stage+'.'+ext+' <- '+dl.suggestedFilename()+'\n')
  await close()
 }
 const importFile=async(stage)=>{
  if(a!=='Q06')await files()
  const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:3600}),press(btn(/^Import/))])
  await fc.setFiles((['Q08','Q10'].includes(a)?'journey2/':'journey/')+a+'/'+stage+'.json')
  await wait(350);await show(stage+'-prompt',true)
  const dlg=role('dialog'),confirm=dlg.getByRole('button',{name:/^(Import|Replace|Load|Open|Continue|Confirm|Restore)/i})
  if(await confirm.count()===1)await press(confirm)
  await wait(420)
 }
 let newctx
 try{
 await show('fresh')
 await importFile('current')
 await show('loaded',true)
 await exportFile('loaded')
 await press(btn(/^Print/));await wait(340);await show('print-prompt')
 if(await role('dialog').count()){
   let go=role('dialog').getByRole('button',{name:/^Print/})
   if(await go.count()===1)await press(go)
   else await press(role('dialog').getByRole('button',{name:/^Print both events/}))
   await wait(300)
 }
 const printPage=ctx.pages().at(-1)
 await printPage.pdf({path:dir+'/current.pdf',format:'A4',printBackground:true,preferCSSPageSize:true})
 if(printPage!==p)await printPage.close()
 if(await role('dialog').count())await close()
 await importFile('baseline')
 await show('original',true)
 await exportFile('original')
 await event(100)
 await show('original-100',true)
 log('DONE')
 }catch(e){log('FAILED',String(e).slice(0,650));if(!p.isClosed())await show('failure',true);process.exitCode=1}
 finally{if(newctx)await newctx.close()}
}
common(run,{which:process.env.WHICH,run:RUN})
