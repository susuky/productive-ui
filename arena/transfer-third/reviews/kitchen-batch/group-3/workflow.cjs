const {file,read,write,entries,run,sizes,recipes,titles}=require('./browser.cjs')
const {plan,state,library,select,add,change,adjuster}=require('./plan.cjs')
const path=require('node:path'),fs=require('node:fs')
const [,,round='run1',...filters]=process.argv
const base='operations/'+round+'/'
async function capture(s,label,ms=350){
 const stem=base+s.stem+'-'+label
 await s.shot(stem,ms)
 await state(s,stem)
}
async function download(s,label,button){
 const [doc]=await Promise.all([s.page.waitForEvent('download',{timeout:4200}),s.press(button)])
 const name='downloads/'+round+'/'+s.stem+'/'+label+'/'+doc.suggestedFilename()
 await doc.saveAs(file(name))
 console.log(name)
 return file(name)
}
async function failure(s,label,err){
 const prefix=base+s.stem+'-failed-'+label
 await capture(s,'failed-'+label)
 write(prefix+'-error.txt',String(err.stack))
 console.log(s.stem,'failed',label,err.message.slice(0,500))
}
async function list(s){
 if(s.mobile&&['V10','V22'].includes(s.alias))await s.press(/^購物清單/)
 await s.wait()
}
async function csv(s,label){
 await list(s)
 await capture(s,label)
 return download(s,label,/^下載 CSV/)
}
async function inspectWork(s){
 const dialog=s.page.getByRole('dialog').or(s.page.getByRole('alertdialog')).first()
 if(await dialog.isVisible()){
  await capture(s,'import-pending')
  const confirm=dialog.getByRole('button',{name:/^(?:確定|確認|開啟|載入|還原|取代|匯入|繼續)/})
  if(await confirm.count()===1)await s.press(confirm)
  else throw Error('請檢查匯入確認視窗')
 }
}

async function desktop(open,alias){
 const s=await open(alias,sizes[0])
 let next="plan"
 try{
  await plan(s,base+s.stem)
  next='initialTotals'
  await csv(s,next)
  next='eggRiceThree'
  await change(s,1,2)
  await csv(s,next)
  next='backToOne'
  await change(s,1,-2)
  await csv(s,next)
  next='withoutSoup'
  if(alias==='V33')await select(s,2)
  await s.press(/^移除.*香菇豆腐蛋花湯/)
  await csv(s,next)
  next='undo'
  await s.press(alias==="V10"?"復原":/復原|撤銷|還原|Undo/)
  await csv(s,next)
  next='recipe'
  await select(s,1)
  await capture(s,'selected')
  const original=await download(s,'recipe',/原食譜 JSON.*蔥花蛋拌飯|蔥花蛋拌飯原食譜 JSON|另存原食譜 JSON/)
  const fresh=await open(alias,sizes[0])
  try{
   await fresh.choose(/^匯入食譜/,original)
   await capture(fresh,'recipe-only')
  }catch(err){await failure(fresh,'recipe-only',err)}
  finally{await fresh.context.close()}
  next='reload'
  await s.page.reload({waitUntil:'load'})
  await capture(s,'reload',550)
  next='work'
  const work=await download(s,'work',/^(下載|另存)工作檔/)
  const url=s.page.url()
  await s.page.close()
  const again=await s.context.newPage()
  await again.goto(url,{waitUntil:'load'})
  await again.evaluate(()=>document.fonts.ready)
  await again.waitForTimeout(350)
  await again.screenshot({path:file(base+s.stem+'-reopened.png')})
  write(base+s.stem+'-reopened.txt',await again.locator('body').ariaSnapshot())
  return work
 }catch(err){await failure(s,next,err)}
 finally{await s.context.close()}
}

async function phone(open,alias,size,work){
 const s=await open(alias,size)
 let next='work-import'
 try{
  s.page.on('dialog',async dialog=>{
   write(base+s.stem+'-import-confirm.txt',dialog.message())
   await dialog.accept()
  })
  if(alias==='V06')await s.press('工作檔')
  await s.choose(/^開啟工作檔/,work)
  await inspectWork(s)
  await capture(s,'received-first',320)
  console.log(s.stem,'first view',(await s.snapshot()).split('\n').filter(t=>t.includes('spinbutton')).join(' '))
  next='adjust'
  await change(s,1,2)
  await capture(s,'egg-three')
  next='add-lime'
  await add(s,4)
  await change(s,4,-1)
  await capture(s,'lime-one')
  next='receiving'
  await csv(s,'receiving')
  next='reopened'
  const url=s.page.url()
  await s.page.close()
  const again=await s.context.newPage()
  await again.goto(url,{waitUntil:'load'})
  await again.evaluate(()=>document.fonts.ready)
  await again.waitForTimeout(400)
  await again.screenshot({path:file(base+s.stem+'-reopened.png')})
  write(base+s.stem+'-reopened.txt',await again.locator('body').ariaSnapshot())
  const button=name=>again.getByRole('button',{name,exact:typeof name==='string'})
  if(alias==='V33')await button(/^選菜/).tap()
  if(alias==='V10')await button('食譜').tap()
  if(alias==='V06')await button(/^其他/).tap()
  if(alias==='V33'||alias==='V10'||alias==='V06'){
   await again.waitForTimeout(320)
   await again.screenshot({path:file(base+s.stem+'-reopened-plan.png')})
   write(base+s.stem+'-reopened-plan.txt',await again.locator('body').ariaSnapshot())
  }
 }catch(err){
  if(s.page.isClosed()){write(base+s.stem+'-failed-'+next+'-error.txt',String(err.stack));console.log(err.message.slice(0,300))}
  else await failure(s,next,err)
  return false
 }finally{await s.context.close()}
 return true
}
run(async open=>{
 for (const {alias} of entries){
  if(filters.length&&!filters.includes(alias))continue
  const work=await desktop(open,alias)
  if(work)for(const size of sizes.slice(1)){
   if(!await phone(open,alias,size,work))break
  }
 }
}).catch(err=>{console.error(err);process.exitCode=1})

