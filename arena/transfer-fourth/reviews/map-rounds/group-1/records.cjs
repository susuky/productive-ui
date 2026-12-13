const {open,run,save,log,fs,entries,snap,settle,aria}=require('./base.cjs')
const {btn,record,start,use}=require('./actions.cjs')
const {out,tap}=require('./transfer2.cjs')
const {row}=require('./active.cjs')
const {map}=require('./add.cjs')
const {edit,edited,lamp,field}=require('./edit.cjs')
const {state}=require('./native.cjs')
const inspect=async(x,k,route)=>{
 const {p,d,a}=x,tag=route+'-'+k
 if(route==='marker'){
  await tap(x,btn(x,'全館'),'home-'+k);await settle(p,460)
  const l=map(x).getByRole('button',{name:new RegExp('^0?'+k+' ')}).first()
  await tap(x,l,tag)
  await snap(p,d+'/'+tag+'-selected',410)
  if(!await p.getByRole('textbox',{name:/名稱/}).count())await tap(x,row(x,k,true),'edit-marker-'+k)
 }else await tap(x,row(x,k,true),tag)
 await snap(p,d+'/'+tag,260)
 const vals={}
 for(let key of ['name','x','y','note'])vals[key]=await field(x,key).inputValue()
 vals.done=await (a==='V16'?p.getByRole('checkbox',{name:new RegExp('0'+k+' ')}).first():field(x,'done')).isChecked()
 log(d+'/records.jsonl',{route,k,...vals})
 await tap(x,btn(x,'取消'),'cancel-'+tag)
 await settle(p,280)
}
const verify=async (b,a)=>{
 const i=0,p=await open(b,a,i),d='records/'+a,x={p,i,d,a},s={}
 const persist=async name=>{s[name]=await state(p);save(d+'/states.json',s)}
 try{
  await start(x);await persist('imported');await out(x,'immediate')
  for(const route of ['list','marker'])for(let k of [1,2,3,4]){
   try{await inspect(x,k,route)}catch(e){log('records/errors.jsonl',{a,k,route,error:e.stack});await snap(p,d+'/'+route+'-'+k+'-error',80);if(await btn(x,'取消').count())await tap(x,btn(x,'取消'),'exit')}
  }
  await out(x,'after-select')
  await tap(x,row(x,4,true),'edit-four');await settle(p,320)
  await edit(x,edited,'edited');await persist('edited');await out(x,'edited')
  await tap(x,btn(x,/^(放大|Zoom in)$/),'zoom-in')
  await settle(p,540);await persist('zoomed')
  await tap(x,btn(x,'全館'),'home');await settle(p,530)
  await persist('home');await out(x,'post-zoom')
  const box=await p.locator('#map').boundingBox()
  const u=Math.round(box.x+box.width*.29),v=Math.round(box.y+box.height*.73)
  await p.evaluate(()=>{window.__reviewPoint=null;map.once('click',e=>window.__reviewPoint=[e.latlng.lng,e.latlng.lat])})
  await p.mouse.click(u,v)
  await snap(p,d+'/placed',370)
  if(await btn(x,'在此新增').count()){await tap(x,btn(x,'在此新增'),'add-here');await settle(p,360)}
  const xy=[await field(x,'x').inputValue(),await field(x,'y').inputValue()],point=await p.evaluate(()=>window.__reviewPoint)
  save(d+'/add-event.json',{u,v,xy,point})
  await edit(x,lamp,'lamp')
  await out(x,'seven')
 }catch(e){log('records/errors.jsonl',{a,phase:'workflow',error:e.stack});await snap(p,d+'/failure',80)}finally{await p.context().close()}
}
if(require.main===module)run(async b=>{for(let a of entries)await verify(b,a)})
module.exports={inspect,verify}
