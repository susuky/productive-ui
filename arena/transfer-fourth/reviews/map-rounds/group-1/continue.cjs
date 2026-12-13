const {btn,record,use}=require('./actions.cjs')
const {snap,aria,save,fs,settle,log}=require('./base.cjs')
const {enter,row}=require('./active.cjs')
const {out,tap}=require('./transfer2.cjs')
const {edit,received}=require('./edit.cjs')
const {select}=require('./handoff.cjs')
const phone=async x=>{
 const {p,a,d}=x
 await enter(x)
 await snap(p,d+'/continue-editor',100)
 await edit(x,received,'rechecked')
 await select(x,5)
 await snap(p,d+'/water',170)
 await select(x,4)
 await snap(p,d+'/back',270)
 await out(x,'phone')
}
module.exports=async(x,b)=>{
 if(x.a==='V32'&&!x.phones.length){await require('./handoff-radio.cjs')(x);await require('./receive.cjs')(x,b)}
 await Promise.all(x.phones.map(async y=>{
  try{await phone(y)}catch(e){log('session.jsonl',{phase:'continue',failed:y.d,error:e.stack});await snap(y.p,y.d+'/continue-error',110)}
 }))
}
module.exports.phone=phone
