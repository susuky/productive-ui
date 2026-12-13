const {browserRun,openProduct,entries,sizes}=require('./base.cjs'), flow=require('./flow.cjs')
browserRun(async b=>{for(const e of entries){
const x=await openProduct(b,e,sizes[0],"numeric/"+e.alias),f=flow(x)
async function capture(state){await x.snap(state);await f.download("standards",state+"-standards");await f.download("results",state+"-results")}
try{await f.loadCSV();await capture("allSix")
await f.toggle();await capture("excludedS5")
await f.edit('s2','0.54','s2');await capture('correctSecondA1')
await f.reverse('afterUndo');await capture('reverted')
await f.edit('s3','0.76','s3');await capture('correctS3')
}catch(err){x.record('exception',err.message);await x.snap('error');console.log(x.dir,err.message.slice(0,140))}
finally{await x.ctx.close()}}})
