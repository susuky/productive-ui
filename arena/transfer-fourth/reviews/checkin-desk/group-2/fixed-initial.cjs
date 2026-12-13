const {run,wait,out,read,aliases,sizes,settle,fs,path,input}=require('./base.cjs')
const {bind}=require('./ui.cjs')
const {desktop,menu,download,select,status,query,reverse}=require('./flow.cjs')
const edit=require('./visual.cjs')
async function record(u,label){
 await u.snap(label,220)
 const storage=await u.p.evaluate(()=>localStorage.getItem('checkin-desk/v1'))
 const rows=await u.role('listitem').allInnerTexts()
 out(u.dir+'/'+label+'.json',{stored:storage?JSON.parse(storage):null,rows})
 console.log(u.a,label,rows.map(v=>v.match(/C1\d\d/)?.[0]).join(','))
}
async function reimport(u){
 await menu(u)
 await u.imp(input,'03-reimport-first')
 const dlg=u.role('dialog')
 if(await dlg.count()){
  let control=dlg.getByRole('button',{name:/^(確認匯入|確認取代|取代目前活動|取代並匯入|確定匯入|匯入並取代|確定取代|繼續匯入|取代活動|開啟活動|取代並開啟|確認開啟|載入活動|匯入活動|確認|取代)$/})
  if(await control.count()===1)await u.act(control,'確認匯入')
 }
 await record(u,'03-restored')
}
async function check(open,a,d){
 const one=bind(await open(a,0,read(input)),d+'/upgrade')
 try{await record(one,'01-upgrade');await download(one,'01-upgrade')}catch(e){await one.err(e)}finally{await one.ctx.close()}
 const u=bind(await open(a,0),d+'/work')
 u.url=u.p.url()
 try{
  await u.imp(input,'02-received-first')
  await download(u,'02-unchanged')
  await reverse(u,'03-undo')
  await download(u,'03-undo')
  await reimport(u)
  await status(u,1)
  await record(u,'04-pending')
  await download(u,'04-pending',true)
  await query(u,'Jordan');await record(u,'04-jordan')
  await query(u,'hARboR');await record(u,'04-harbor')
  await select(u,/場次/,0);await status(u,0)
  await query(u,'Jordan');await record(u,'04-jordan-all')
  await download(u,'04-all')
  await query(u,'李佳怡')
  await record(u,'05-same-name')
  await u.openGuest('C111')
  await record(u,'05-selected')
  await download(u,'05-selected')
  await query(u,'');await select(u,/場次/,2)
  await u.openGuest('C111')
  await edit(u,'06-new',false)
  await desktop(u)
  console.log(a,'01–09 completed')
 }catch(e){if(!u.p.isClosed())await u.err(e);else console.log(u.dir,e.stack)}finally{await u.ctx.close()}
}
if(require.main===module)run(async open=>{
 const [which='all',root='fixed']=process.argv.slice(2)
 for(const a of aliases.filter(x=>which==='all'||which.includes(x)))await check(open,a,root+'/'+a)
})
module.exports=check
