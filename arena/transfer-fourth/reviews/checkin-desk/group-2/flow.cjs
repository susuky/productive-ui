const {run,out,input,read,aliases,sizes,wait,fs,path,settle}=require('./base.cjs'),{bind,note1,note2}=require('./ui.cjs')
const edit=require('./visual.cjs')
const isOriginal=u=>u.a==='original/app'
async function menu(u){
 if(!isOriginal(u)&&!(await u.btn(/^下載/).count())){await u.act(u.files,'活動檔／交班');await wait(250)}
}
async function download(u,stem,csv=false){
 await menu(u)
 const item=u.btn(csv?/^匯出目前名單/:/^下載/)
 const pathdir=u.dir+'/downloads/'+stem
 if(u.mobile&&!(await u.visible(item)).hit)await u.swipe(u.h-60,-130)
 const d=u.p.waitForEvent('download',{timeout:4400}).catch(()=>null)
 await u.act(item,csv?'匯出目前名單':'下載活動')
 let f=await d;if(!f)throw Error('Download absent '+stem)
 const file=pathdir+'/'+f.suggestedFilename()
 fs.mkdirSync(pathdir,{recursive:true});await f.saveAs(file)
 u.event('download',{file,suggestedFilename:f.suggestedFilename()})
 await wait(130)
 if(!isOriginal(u)&&await item.count()){
  if(u.mobile)await u.act(u.btn(/^關閉/),'關閉活動檔')
  else await u.p.keyboard.press('Escape')
  await wait(230)
 }
 return file
}
async function status(u,idx){
 const labels=['全部','未報到','已報到'],s=labels[idx]
 if(u.a==='V29'){
  const radio=u.p.getByRole('radio',{checked:true})
  await u.tab(radio,'報到狀態')
  for(let j=0;j<3;j++){
   if(await u.p.getByRole('radio',{checked:true,name:new RegExp('^'+s)}).count())break
   await u.p.keyboard.press('ArrowRight');await wait(90)
  }
 }else if(u.a==='V35'||isOriginal(u))await select(u,/報到/,idx)
 else await u.act(u.btn(new RegExp('^'+s+' ')),'狀態 '+s)
 u.event('status filter',{s})
 await wait(180)
}
async function select(u,label,idx){
 const loc=u.role('combobox',label)
 await u.tab(loc,label.toString())
 await u.p.keyboard.press('Home')
 for(let i=0;i<idx;i++)await u.p.keyboard.press('ArrowDown')
 await wait(180)
 u.event('select',{label:label.toString(),idx,received:await loc.inputValue()})
}
async function query(u,text){await u.enter(u.search,text,'搜尋')}
async function setCheck(u,code,txt,stem){
 await u.openGuest(code)
 await u.snap(stem+'-edit',120)
 await u.act(u.box,'已報到','Space')
 await u.enter(u.notes,txt,'備註 '+code)
 await u.act(u.save,'儲存')
 await u.snap(stem+'-saved',430)
}
async function reverse(u,stem){
 await u.act(u.undo.first(),'復原');await wait(260)
 if(await u.btn(/^確認復原/).count()){await u.snap(stem+'-confirm');await u.act(u.btn(/^確認復原/),'確認復原')}
 await u.snap(stem,490)
}
async function desktop(u){
 await download(u,'06-active')
 await reverse(u,'06-undo')
 await download(u,'06-undo')
 await edit(u,'06-redo',false)
 await query(u,'C109')
 await setCheck(u,'C109','已領證件','07-C109')
 await download(u,'07-saved')
 await reverse(u,'07-undo')
 await download(u,'07-undo')
 await query(u,'')
 await status(u,2)
 await u.snap('08-filtered')
 await download(u,'08-filtered',true)
 await download(u,'08-all')
 await status(u,0)
 await u.openGuest('C111')
 await u.snap('09-selected')
 await u.p.reload();await u.snap('09-reloaded',590)
 const handoff=await download(u,'09-handoff')
 await u.p.close()
 const page=await u.ctx.newPage();await page.goto(u.url);await settle(page)
 await page.screenshot({path:u.dir+'/09-reopened.png'})
 out(u.dir+'/09-reopened.txt',await page.locator('body').ariaSnapshot())
 u.event('close and reopen',{view:'09-reopened.png'})
 await page.close()
 return handoff
}
module.exports={desktop,menu,download,select,status,query,setCheck,reverse}
