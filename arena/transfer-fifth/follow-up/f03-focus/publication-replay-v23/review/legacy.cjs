const {run}=require('./run.cjs'),{enter}=require('./touch.cjs')
run('legacy',async a=>{
await a.open('files/orig-1440-upstream.svg','foam')
for(let [obj,id] of [['shore','red'],['loft','dune']]){
const s=async label=>{await a.settle();return a.state(obj+'-'+label,obj)}
await s('before');await enter(a,id);await a.keys('Home','ArrowRight','End','ArrowLeft','ArrowLeft');await s('nav');await a.type('U');await s('edit');await a.keys('Control+z');await s('undo');await a.keys('Escape');await a.ui('#tool_select')}
await a.save('legacy')
})
