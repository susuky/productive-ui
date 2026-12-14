const {run}=require('./run.cjs')
run('reopen-hit',async a=>{
for(const typ of ['compact','native','legacy'])for(const [obj,id] of [['shore','blue'],['loft','dune']]){
const label=typ+'-'+id;await a.init();await a.open('files/hit-'+a.w+'-'+label+'.svg','foam');await a.state(label+'-reopened',obj);await a.ui('#tool_text');await a.pick(obj);await a.state(label+'-before',obj);await a.type('R');await a.settle();await a.state(label+'-typed',obj);await a.keys('Control+z');await a.settle();await a.state(label+'-undo',obj);await a.keys('Control+y');await a.settle();await a.state(label+'-redo',obj);await a.ui('#tool_select');await a.save(label)
}
})
