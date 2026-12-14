const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs'),{flow}=require('./flow.cjs')
;(async()=>{let b=await launch();for(let a of ['Y34','Y22']){
 let dir=process.argv[2]+'/'+a,log={...logInit(),steps:[]};fs.mkdirSync(dir,{recursive:true})
 let x=await flow(b,a,sizes[0],dir,log,base+'upstream/index.html')
 try{
   log.controls=await x.controls();await x.shot('04-archive-before-press')
   await x.act('#share');await x.wait(520);log.value=await x.l('#shareurl').inputValue();log.uri=x.p.url()
   log.visible=await x.l('#shareurl').isVisible();await x.shot('05-archive-after-press')
 }catch(e){log.issue=e.stack;await x.shot('05-archive-attempt')}
 finally{save(dir+'/press-on-archive.json',log);console.log(a,log.missing.length,log.value,log.visible,log.issue?.slice(0,200));await x.ctx.close()}
}await b.close()})().catch(e=>{console.error(e);process.exit(1)})
