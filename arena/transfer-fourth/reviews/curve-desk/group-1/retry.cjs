const {browserRun,openProduct,entries,sizes}=require('./base.cjs'),flow=require('./flow.cjs'),more=require('./continue.cjs')
browserRun(async b=>{for(const e of entries.filter(e=>process.argv.slice(2).includes(e.alias))){let x=await openProduct(b,e,sizes[0],(process.env.RUN||'retry')+'/'+e.alias+'/1440x900'),f=flow(x)
try{await x.snap('initial');await f.loadCSV();await x.snap('allSix');await f.toggle();await x.snap('excludedS5');await f.edit('s3','0.76','s3');await x.snap('active');await more(x)}
catch(err){console.log(x.dir,err.message);x.record('exception',err.message);if(!x.p.isClosed())await x.snap("continue-error")}finally{await x.ctx.close()}}})
