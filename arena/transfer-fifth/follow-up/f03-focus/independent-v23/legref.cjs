const {run}=require('./run.cjs'),{enter,events}=require('./touch.cjs')
run('legref',async a=>{
await a.open('files/orig-1440-upstream.svg','foam');await events(a)
for(let [obj,id,sub] of [['shore','blue','MNR'],['loft','dune','Dune']]){
 const s=async n=>{await a.settle();return a.state(obj+'-'+n,obj)}
 await enter(a,id);let now=await s('hit')
 let idx=now.text[0].indexOf(sub);await a.keys('Home',...Array(idx).fill('ArrowRight'));await s('beforeWord');await a.shot(obj+'-before')
 await a.keys(...Array(sub.length).fill('Shift+ArrowRight'));await s('word');await a.shot(obj+'-word')
 await a.type('K');await s('after');await a.keys('Control+z');await s('undo');await a.shot(obj+'-undo');await a.keys('Escape');await a.ui('#tool_select')
}
await a.save('restored')
})
