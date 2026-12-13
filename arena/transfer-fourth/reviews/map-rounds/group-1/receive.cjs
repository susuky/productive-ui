const {start,record,btn}=require('./actions.cjs')
const {open,snap,sizes,fs,path,log}=require('./base.cjs')
const {out}=require('./transfer2.cjs')
const {row}=require('./active.cjs')
const create=async (b,a,i,d,from)=>{
 const p=await open(b,a,i),x={a,i,d,p}
 p.on('dialog',async diag=>{record(x,{dialog:diag.message(),action:'accept'});await diag.accept()})
 await start(x,from,'received-first')
 record(x,{beforeAnyOtherInteraction:true,selectedRow:await row(x,4,false).boundingBox({timeout:700}).catch(()=>null)})
 return x
}
module.exports=async(x,b)=>{
 const {d,a}=x
 x.phones=[]
 for(let i=1;i<sizes.length;i++){
  const dd='screens/'+a+'/'+sizes[i].join('x')
  try{
   const y=await create(b,a,i,dd,path.resolve(d+'/downloads/handoff.json'))
   x.phones.push(y)
   await out(y,'received')
  }catch(e){log('session.jsonl',{failed:dd,phase:'receive',error:e.stack});const y=x.phones.find(v=>v.i===i);if(y)await snap(y.p,dd+'/receive-error',70)}
 }
}
module.exports.create=create
