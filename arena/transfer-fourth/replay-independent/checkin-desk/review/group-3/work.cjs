const {delay,read,path,sample}=require('./common.cjs')
const {notes,check,row,undo,files,search,save,note,revised,change,open}=require('./steps.cjs')
async function menu(u){
 if(u.alias==='original')return
 if(!await u.has(u.btn(/^下載活動/)))await u.act(files(u))
 await u.settle(180)
}
async function out(u,name,kind='json'){
 await menu(u)
 const b=u.btn(kind==='csv'?/^匯出目前名單/:/^下載活動/)
 await u.dump(name+'-choice')
 const result=await u.download(b,name)
 await u.settle(140)
 if(u.alias!=='original'&&await u.has(b)){
   if(u.mobile)await u.act(u.btn(/^關閉/).first())
   else await u.press('Escape')
   await u.settle(160)
 }
 return result
}
async function reverse(u,name){
 const b=undo(u)
 if(u.alias==='V20'&&u.mobile&&await u.has(u.btn('復原')))await u.act(u.btn('復原'))
 else await u.act(b.first())
 await u.shot(name)
}
async function query(u,val,name){
 await u.enter(search(u),val);await u.settle(120)
 if(name)await u.shot(name)
}
async function select(u,box,i){
 const b=u.role('combobox',box)
 await u.tab(b)
 await u.press('Home')
 for(let j=0;j<i;j++)await u.press('ArrowDown')
 await u.settle(160)
}
async function status(u,i){
 if(u.alias==='V28')return select(u,'報到狀態',i)
 await u.act(u.btn([/^全部 \d+/,/^未報到 \d+/,/^已報到 \d+/][i]))
 await u.settle(150)
}
async function report(u,name,e){
 u.log('failed',{name,error:e.stack})
 console.error('failed',name,u.dir,e.message.slice(0,350))
 if(!u.p.isClosed())await u.shot(name+'-error').catch(()=>{})
}
async function initial(u,file=sample,name='received-first'){
 await u.file(u.btn('匯入活動'),file)
 await u.shot(name)
}
async function afterSave(u,keepDownloads=true){
 if(keepDownloads)await out(u,'first-save')
 await reverse(u,'undo-C111')
 if(u.mobile)await open(u,'C111')
 if(!await u.has(notes(u)))await open(u,'C111')
 await change(u,note)
 await u.shot('C111-redone')
 await query(u,'C109','C109-search')
 await open(u,'C109')
 await change(u,'已領證件')
 await u.shot('C109-saved')
 await reverse(u,'undo-C109')
 await query(u,'','query-cleared')
}
async function receiver(u,handoff){
 await initial(u,handoff)
 const target=await u.observe(row(u,'C111'))
 u.log('received-selection',{target})
 await open(u,'C111')
 await u.shot('received-editor')
 await change(u,revised)
 await u.shot('revised')
 await query(u,'C114','C114-search')
 await open(u,'C114')
 await change(u,'補發票卡')
 await u.shot('C114-saved')
 await reverse(u,'undo-C114')
 return await out(u,'return')
}
module.exports={menu,out,reverse,query,select,status,report,initial,afterSave,receiver}
