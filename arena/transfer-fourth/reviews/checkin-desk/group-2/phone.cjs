const {run,out,input,read,aliases,sizes,wait,fs,path,settle}=require('./base.cjs'),{bind,note1,note2}=require('./ui.cjs')
const {download,query,setCheck,reverse}=require('./flow.cjs')
const firstFile=(d,stem)=>path.join(d,'downloads',stem,fs.readdirSync(path.join(d,'downloads',stem))[0])
const reachable=async(u,loc,name)=>{
 let b=await u.visible(loc);u.event('next action',{name,...b})
 if(!b.hit){
   await u.swipe(205,Math.min(u.h-220,235))
   await u.snap('scroll-'+name,100)
 }
}
async function phone(u,f){
 await u.imp(f)
 await u.openGuest('C111')
 await u.snap('10-edit')
 u.event('read selected note',{value:await u.notes.inputValue(),box:await u.visible(u.notes)})
 await u.enter(u.notes,note2,'備註 C111 更正')
 await u.act(u.save,'儲存更正')
 await u.snap('10-corrected',590)
 await reachable(u,u.search,'search')
 await query(u,'C114')
 await u.snap('11-C114-found',170)
 await setCheck(u,'C114','補發票卡','11-C114')
 await reachable(u,u.undo.first(),'undo')
 await reverse(u,'11-undone')
 await reachable(u,u.files,'files')
 return await download(u,'11-phone')
}
async function transfer(open,f,a,dir,more=true){
 const u=bind(await open(a),dir)
 try{
  await u.imp(f)
  await download(u,'returned')
  await download(u,'list',true)
  if(more){
   await setCheck(u,'C114','接班完成','12-next')
   await download(u,'next')
  }else{
   await u.openGuest('C111')
   await u.snap('09-legacy-open',230)
   await query(u,'C109')
   await u.snap('09-legacy-search',230)
  }
  console.log(dir,'ok')
 }catch(e){await u.err(e)}
 finally{await u.ctx.close()}
}
async function all(open,a,source,dest,indices,action){
 const f=firstFile(source,'09-handoff')
 if(action==='legacy')return await transfer(open,f,'original/app',dest+'/09-original',false)
 for(const i of indices){
   const dir=dest+'/'+sizes[i].join('x')
   if(action==='phone'){
    const u=bind(await open(a,i),dir)
    try{console.log(dir,'ok',await phone(u,f))}catch(e){await u.err(e)}finally{await u.ctx.close()}
   }
   if(action==='return'){
    if(!fs.existsSync(dir+'/downloads/11-phone')){console.log('missing return',dir);continue}
    const returned=firstFile(dir,'11-phone')
    for(const [app,sub] of [[a,'12-desktop'],['original/app','12-original']])await transfer(open,returned,app,dir+'/'+sub)
   }
 }
}
if(require.main===module)run(async open=>{
 const [action='phone',which='all',ids='1234',root='transfer']=process.argv.slice(2)
 for(const a of aliases.filter(x=>which==='all'||which.includes(x))){
   const src=a==='V33'?'repair/V33/1440x900':'visual/'+a+'/1440x900'
   if(fs.existsSync(src+'/downloads/09-handoff'))await all(open,a,src,root+'/'+a,[...ids].map(Number),action)
   else console.log('missing desktop handoff',a)
 }
})
module.exports={phone,transfer,all}
