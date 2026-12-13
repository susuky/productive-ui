const {btn,record,use}=require('./actions.cjs')
const {snap,aria,save,fs,settle,log,path}=require('./base.cjs')
const {out,tap}=require('./transfer2.cjs')
const {select,pan}=require('./handoff.cjs')
const {create}=require('./receive.cjs')
const cycle=async (x,home=false)=>{
 const {p,d,a}=x
 await tap(x,btn(x,/^(縮小|Zoom out)$/),'zoom-out')
 await settle(p,390)
 await pan(x)
 await snap(p,d+'/panned-out',110)
 await tap(x,btn(x,/^(放大|Zoom in)$/),'zoom-in')
 await snap(p,d+'/zoomed-in',470)
 if(home){
  await tap(x,a==='V32'?p.getByRole('radio',{name:'平面圖'}):p.getByText('平面圖',{exact:true}).first(),'switch-floor')
  await tap(x,btn(x,'全館'),'home')
  await snap(p,d+'/home',590)
 }
}
const roundtrip=async (y,b)=>{
 const {a,d,p}=y,dd=d+'/return'
 const z=await create(b,a,0,dd,path.resolve(d+'/downloads/phone.json'))
 try{
  await out(z,'returned')
  await select(z,7)
  await snap(z.p,dd+'/lamp',150)
  await out(z,'lamp','csv')
  await cycle(z)
  await out(z,'cycled')
 }finally{await z.p.context().close()}
 await cycle(y,true)
 await y.p.context().close()
}
module.exports=async (x,b)=>{
 await Promise.all(x.phones.map(async y=>{try{await roundtrip(y,b)}catch(e){
 log('session.jsonl',{phase:'return',failed:y.d,error:e.stack});await snap(y.p,y.d+'/return-error',120).catch(()=>{})}}))
}
module.exports.cycle=cycle;module.exports.roundtrip=roundtrip
