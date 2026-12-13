const ui=require('./ui.cjs')
const {fs,path,out,entries,session,shot,prepare,write,aria,press,adjust,select,upload,settle,titles,spin,B}=ui
async function record(p,name){
 await shot(p,name)
 write(name+'-visible.txt',await p.locator('body').innerText())
}
async function download(p,button,to){
 const [file]=await Promise.all([p.waitForEvent('download',{timeout:4500}),press(p,button)])
 const local=path.join(out,to)
 await file.saveAs(local)
 write(to+'.download.txt',file.suggestedFilename())
 return local
}
async function failed(p,name,e){
 const dest='adapters/'+name+'-'+Date.now()
 await record(p,dest)
 write(dest+'.log',e.stack)
 console.log(dest,e.message.split('\n')[0],(await aria(p)).split('\n').filter(l=>/dialog|status|復原|撤銷|確認|取消/.test(l)).slice(-6))
}
async function desktop(fresh,a){
 const n='desktop/'+a+'-',d='downloads/'+a+'/'
 const p=await fresh(a)
 let stage='start'
 try{
  await prepare(p,a,n+'plan')
  const state=async name=>{stage=name;await record(p,n+name);await download(p,/CSV/,d+name+'.csv')}
  await state('base')
  await adjust(p,a,1,3);await state('egg3')
  await adjust(p,a,1,1);await state('egg1')
  stage='remove'
  await select(p,a,2)
  await press(p,/移除.*香菇豆腐蛋花湯/)
  await state('removed')
  await press(p,/復原|撤銷|還原/)
  await state('undone')
  stage='recipe'
  await select(p,a,1)
  const recipe=await download(p,/下載.*蔥花蛋拌飯.*JSON|下載原食譜 JSON 蔥花蛋拌飯/,d+'egg-rice.json')
  const q=await fresh(a)
  try{
   await upload(q,[recipe])
   await record(q,n+'reimport')
  }finally{await q.context().close()}
  stage='reload'
  await record(p,n+'before-reload')
  await p.reload();await settle(p)
  await record(p,n+'reload')
  const file=await download(p,/下載工作檔|匯出工作檔/,d+'work.json')
  const before=p.url()
  const workPage=await p.context().newPage()
  await p.close()
  await workPage.goto(before)
  await record(workPage,n+'reopen')
  console.log('desktop',a,'ok',file)
 }catch(e){await failed(p,a+'-'+stage,e)}
 finally{await p.context().close()}
}
if(require.main===module)session(async fresh=>{
 for(const {alias:a} of entries){
  if(process.env.ALIAS&&!process.env.ALIAS.includes(a))continue
  await desktop(fresh,a)
 }
})
module.exports={record,download,failed}
