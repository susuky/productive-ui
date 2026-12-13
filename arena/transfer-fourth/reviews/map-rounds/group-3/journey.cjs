const {fs,path,dir,entries,sizes,wait,input,save,start,open,aria,shot}=require('./base.cjs')
const {btn,tap}=require('./discover.cjs'),{receive}=require('./routes.cjs')
const {mobile,field,pos,visible,gesture,bring,press,write,record,change,editVals,short}=require('./human.cjs')
const row=(p,n)=>p.getByRole('listitem').getByRole('button',{name:new RegExp('^'+n+' ')}).first()
const marker=(p,n)=>btn(p,new RegExp('^'+n+' [^，]+，')).first()
const waitSet=p=>wait(p,550)
const newVals={name:'備用燈',x:'180.5',y:'150.25',note:'晚場使用',done:false,selected:'07'}
function logit(log,action,fields={}){log.push({action,...fields})}
async function snap(p,stem,log,label){
 await shot(p,stem+'/'+label)
 logit(log,label,{roles:await aria(p)})
}
async function down(p,a,stem,log,label,ext='json'){
 let b
 if(a==='V34')b=btn(p,ext==='csv'?/CSV/:/^匯出(.*交接檔)?$/)
 else{
  await press(p,btn(p,/匯出/).first(),log,'匯出選單')
  b=btn(p,ext==='csv'?/CSV/:/交接檔.*JSON/).last()
 }
 const promise=p.waitForEvent('download',{timeout:4000}).catch(()=>null)
 await press(p,b,log,'下載 '+label)
 const d=await promise
 if(!d)throw Error('沒有下載 '+label)
 const dest=stem+'/'+label+'.'+ext
 await d.saveAs(dest)
 logit(log,'download',{dest,nativeName:d.suggestedFilename()})
 return path.resolve(dest)
}
async function leave(p,a,log){
 if(!await field(p,/名稱/).count())return
 let c=a==='V30'?btn(p,/^返回清單$/):btn(p,/^取消$/)
 if(!await c.count()&&a==='V09')c=btn(p,/^儲存$/)
 if(!await c.count()&&a==='V34')c=btn(p,/^取消編輯$/)
 if(await c.count())await press(p,c.first(),log,'收回編輯')
 await wait(p,270)
}
async function add(p,a,stem,log){
 await press(p,btn(p,/^全館$/),log,'全館');await waitSet(p)
 await press(p,btn(p,/^新增巡點$/).first(),log,'新增')
 let x=['V31','V30'].includes(a)?230:620
 await p.mouse.click(x,640);await waitSet(p)
 logit(log,'map position',{x,y:640})
 await snap(p,stem,log,'add')
 await change(p,a,log,newVals)
 if(await p.getByRole('heading',{name:/^新增巡點$/}).count()){
  await press(p,btn(p,/^新增巡點$|^儲存巡點$/).last(),log,'確認新增')
  await waitSet(p)
 }
 await snap(p,stem,log,'added')
 await down(p,a,stem,log,'07-add')
}
async function undo(p,a,stem,log){
 await press(p,row(p,'02'),log,'東入口');await wait(p,390)
 await snap(p,stem,log,'east')
 await press(p,btn(p,/^刪除$/).first(),log,'刪除')
 let d=p.getByRole('dialog').getByRole('button',{name:/刪除|確認/})
 if(await d.count())await press(p,d.first(),log,'刪除確認')
 await snap(p,stem,log,'removed')
 await press(p,btn(p,/復原|撤銷|還原|恢復|Undo/i).first(),log,'復原')
 await waitSet(p)
 await snap(p,stem,log,'restored')
 await down(p,a,stem,log,'08-undo')
 await down(p,a,stem,log,'09-all','csv')
}
async function pan(p,a,log){
 let x=['V31','V30'].includes(a)?385:785
 await p.mouse.move(x,510);await p.mouse.down();await p.mouse.move(x+87,465,{steps:20});await wait(p,180);await p.mouse.up();await waitSet(p)
 logit(log,'map drag',{x,y:510,to:[x+87,465]})
}
async function handoff(p,a,stem,log,observe){
 await press(p,btn(p,/^全館$/),log,'全館');await waitSet(p)
 await p.getByRole('radio',{name:'分區圖'}).check();await waitSet(p)
 await press(p,btn(p,/Zoom in|放大/),log,'放大');await waitSet(p)
 await pan(p,a,log)
 await press(p,row(p,'04'),log,'04 接線')
 await wait(p,850)
 await snap(p,stem,log,'chosen')
 if(observe)await observe(p,log,'chosen')
 await down(p,a,stem,log,'10-chosen')
 await p.reload();await wait(p,770)
 await snap(p,stem,log,'reloaded')
 if(observe)await observe(p,log,'reloaded')
 await down(p,a,stem,log,'11-reload')
 let ctx=p.context(),url=p.url()
 await p.close()
 let q=await ctx.newPage()
 q.setDefaultTimeout(2300)
 q.on('dialog',async d=>{logit(log,'dialog',{message:d.message()});await d.accept()})
 await q.goto(url);await wait(q,800)
 await snap(q,stem,log,'reopened')
 if(observe)await observe(q,log,'reopened')
 return down(q,a,stem,log,'12-handoff')
}
async function desktop(b,a,folder,observe,setup){
 const stem=folder+'/'+a+'/desk',log=[]
 fs.mkdirSync(stem,{recursive:true})
 let p=await open(b,a,sizes[0],{onDialog:message=>logit(log,'dialog',{message}),setup})
 try{
  await receive(p)
  await snap(p,stem,log,'received-first')
  if(observe)await observe(p,log,'sample')
  await down(p,a,stem,log,'01-original')
  await record(p,a,log);await change(p,a,log,editVals)
  await snap(p,stem,log,'short')
  if(observe)await observe(p,log,'corrected')
  await down(p,a,stem,log,'05-short')
  await add(p,a,stem,log)
  await undo(p,a,stem,log)
  return await handoff(p,a,stem,log,observe)
 }catch(e){
  logit(log,'error',{err:String(e),stack:e.stack});console.log('error',stem,e.message.slice(0,250))
  let q=p.context().pages()[0];if(q)await snap(q,stem,log,'failure')
 }finally{
  save(stem+'/work.json',log);await p.context().close()
 }
}
module.exports={row,marker,waitSet,newVals,logit,snap,down,leave,add,undo,pan,handoff,desktop}
if(require.main===module)start(async b=>{
 for(let {alias:a} of entries){
 if(process.argv[3]&&a!==process.argv[3])continue
 console.log('result',a,await desktop(b,a,process.argv[2]||'journey'))
 }
})
