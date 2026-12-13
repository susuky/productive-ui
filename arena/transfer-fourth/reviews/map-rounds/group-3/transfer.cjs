const {fs,path,dir,entries,sizes,wait,input,save,start,open,aria,shot}=require('./base.cjs')
const {btn}=require('./discover.cjs'),{receive}=require('./routes.cjs')
const {mobile,field,pos,visible,gesture,bring,press,write,record,change,editVals}=require('./human.cjs')
const {row,marker,waitSet,newVals,logit,snap,down,leave,add,undo,pan,handoff,desktop}=require('./journey.cjs')
async function phone(b,a,folder,s,f,observe,setup){
 const stem=folder+'/'+a+'/'+s.join('x'),log=[]
 fs.mkdirSync(stem,{recursive:true})
 let p=await open(b,a,s,{onDialog:message=>logit(log,'dialog',{message}),setup})
 try{
  await receive(p,f)
  await snap(p,stem,log,'received-first')
  if(observe)await observe(p,log,'receive')
  await down(p,a,stem,log,'13-received')
  await record(p,a,log)
  await snap(p,stem,log,'before-input')
  await change(p,a,log,{note:'已複查，留 1 條\n線槽 🌿',done:false})
  await snap(p,stem,log,'changed')
  if(observe)await observe(p,log,'changed')
  await down(p,a,stem,log,'14-changed')
  if(a==='V30')await press(p,btn(p,/下一個巡點/),log,'下一個')
  else await press(p,row(p,'05'),log,'茶水台')
  await waitSet(p)
  await snap(p,stem,log,'water')
  if(a==='V30')await press(p,btn(p,/上一個巡點/),log,'上一個')
  else{
   if(a==='V34'||a==='V09')await leave(p,a,log)
   await press(p,row(p,'04'),log,'回到接線')
  }
  await waitSet(p)
  await snap(p,stem,log,'back')
  if(observe)await observe(p,log,'back')
  let out=await down(p,a,stem,log,'15-return')
  if(observe)await observe(p,log,'returned')
  await press(p,btn(p,/Zoom in|放大/),log,'放大');await waitSet(p)
  await press(p,btn(p,/Zoom out|縮小/),log,'縮小');await waitSet(p)
  await press(p,btn(p,/全館/),log,'全館');await waitSet(p)
  await snap(p,stem,log,'controls')
  if(observe)await observe(p,log,'home')
  return out
 }catch(e){
  logit(log,'error',{err:String(e),stack:e.stack});console.log('error',stem,e.message.slice(0,280))
  await snap(p,stem,log,'failure')
 }finally{
  save(stem+'/work.json',log);await p.context().close()
 }
}
async function back(b,a,folder,s,f,observe,setup){
 const stem=folder+'/'+a+'/'+s.join('x')+'/desktop',log=[]
 fs.mkdirSync(stem,{recursive:true})
 let p=await open(b,a,sizes[0],{onDialog:message=>logit(log,'dialog',{message}),setup})
 try{
  await receive(p,f)
  await snap(p,stem,log,'received-first')
  if(observe)await observe(p,log,'receive')
  await down(p,a,stem,log,'16-received')
  await press(p,row(p,'07'),log,'備用燈');await waitSet(p)
  await snap(p,stem,log,'lamp')
  await down(p,a,stem,log,'17-all','csv')
  if(observe)await observe(p,log,'lamp')
  await pan(p,a,log)
  await press(p,btn(p,/放大|Zoom in/),log,'放大');await waitSet(p)
  if(observe)await observe(p,log,'zoom')
  await press(p,btn(p,/縮小|Zoom out/),log,'縮小');await waitSet(p)
  if(observe)await observe(p,log,'zoomout')
  await snap(p,stem,log,'after-pan')
  await down(p,a,stem,log,'18-final')
 }catch(e){
  logit(log,'error',{err:String(e),stack:e.stack});console.log('error',stem,e.message.slice(0,220))
  await snap(p,stem,log,'failure')
 }finally{
  save(stem+'/work.json',log);await p.context().close()
 }
}
module.exports={phone,back}
if(require.main===module)start(async b=>{
 for(let {alias:a} of entries){
 if(process.argv[3]&&a!==process.argv[3])continue
 let folder=process.argv[2]||'first-run',source=process.argv[4]||folder
 let f=path.resolve(source+'/'+a+'/desk/12-handoff.json')
 if(!fs.existsSync(f)){console.log(a,'missing work');continue}
 await Promise.all(sizes.slice(1).map(async s=>{
 let r=await phone(b,a,folder,s,f)
 if(r)await back(b,a,folder,s,r)
 console.log('done',a,s.join('x'))
 }))
 }
})
