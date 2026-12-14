const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs'),{flow}=require('./flow.cjs')
;(async()=>{let b=await launch()
for (let a of names)for(let s of sizes){
 let log={...logInit(),steps:[]}, dir=(process.argv[2]||'matched')+'/'+a+'-'+s[0],x
 if(process.argv[3]&&!process.argv[3].includes(a+'-'+s[0]))continue
 fs.mkdirSync(dir,{recursive:true})
 try {
 x=await flow(b,a,s,dir,log)
 await x.example();await x.shotLog('01-original');await x.loadGraph();await x.shotLog('02-graph');await x.notes();await x.shotLog('03-notes')
 await x.engine('neato');await x.view('dot');await x.view(x.mobile?'diagram':'split');await x.wait(320);await x.shotLog('04-neato')
 let file=await x.saveReview();await x.ctx.close()
 x=await flow(b,a,s,dir,log);await x.open(file);await x.shotLog('05-receiver');await x.act('#note');log.finished=true
 console.log(a,s[0],(await x.summary()).note,(await x.summary()).engine)
 }catch(e){log.blockedState=e.stack;console.log(a,s[0],e.stack.slice(0,500));if(x)await x.shot('blocked').catch(()=>{})}
 finally{save(dir+'/trace.json',log);if(x)await x.ctx.close()}
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
