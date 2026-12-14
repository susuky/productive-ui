const {run,origin,fs,path}=require('./common.cjs')
const {graph}=require('./workflow.cjs')
const coords={start:[10,140],east:[130,140],west:[130,30],archive:[270,140],north:[270,240],publish:[400,170],standby:[10,30]}
const fixed=graph.replace(/(\w+) \[label=/g,(m,k)=>coords[k]?k+' [pos="'+coords[k].join(',')+'!",label=':m)
run(process.argv[2]||'engines-replay',async t=>{
 t.upstream=!!process.env.UPSTREAM;t.report.requests=[]
 await t.init(origin+'/site/index.html',t.upstream?'original':'host')
 await t.dotInput(fixed);await t.toGraph()
 if(!t.upstream){await t.select('east');await t.note('layout review')}
 t.report.engines=await t.loc('#engine select').evaluate(e=>Array.from(e.options,o=>o.value))
 for(const e of t.report.engines){
  await t.engine(e);await t.shot('engine-'+e)
 }
 await t.engine('dot');await t.shot('final-dot')
})
