const {browserRun,openProduct,entries,sizes,fs}=require('./base.cjs'),controls=require('./interact.cjs')
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
browserRun(async b=>{const ready=[];for(const e of entries){
const pages=[];for(const sz of sizes){const dir='views/'+e.alias+'/'+sz.join('x');pages.push(await openProduct(b,e,sz,dir))}
await Promise.all(pages.map(async x=>{const c=controls(x)
try{await x.snap('initial');await c.loadCSV();await x.snap('allSix',false);await c.toggle();await x.snap('excludedS5',false);await c.edit('s3','0.76','s3');await x.wait(1600);let tree=await x.snap('active');console.log(x.dir,tree.includes('0.0206'),tree.includes('19.417476'));if(x.phone)await x.ctx.close();else ready.push(x)}
catch(err){x.record('exception',err.message);await x.snap('error');console.log(x.dir,err.message);await x.ctx.close()}}))
}
if(process.env.VISUAL_ONLY)return
for(let i=0;i<560;i++){if(process.env.REPLAY||(fs.existsSync("visual-first.json")&&fs.existsSync('continue.cjs'))){const more=require('./continue.cjs');for(const x of ready){try{if(!process.env.REPLAY||x.alias!=="V02")await more(x)}catch(err){console.log('continue',x.dir,err.stack);x.record('exception',err.message);await x.snap("continue-error")}finally{await x.ctx.close()}}return};await delay(1000)}
})
