const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs')
;(async()=>{let b=await launch()
for (let a of names)for(let s of sizes){
 let log=logInit(), dir='preview/'+a+'-'+s[0]
 fs.mkdirSync(dir,{recursive:true})
 let known=JSON.parse(fs.readFileSync(root+'/visual/'+a+'/'+s.join('x')+'/observed.json'))
 log.visualEvents=known.events;log.suppliedViewports=known.states.map(x=>x.viewport)
 let {p,ctx,controls,vp,shot}=await make(b,a,s,dir,log)
 log.vp=await vp();log.controls=await controls();await shot('start');console.log(a,s[0],JSON.stringify(log.vp),log.errors);if(s[0]!=390)console.log(log.controls.join('\n'));if(s[0]==1440)console.log(log.visualEvents)
 save(dir+'/initial.json',log);await ctx.close()
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
