const {run}=require('./run.cjs')
run('freshhit',async a=>{
for(let [tag,file] of [['legacy','files/clean-1440-old.svg']]){
if(tag!=='compact')await a.init()
await a.open(file,'foam');await a.pick('ice')
for(let [obj,id,word] of [['shore','blue','MNR'],['loft','dune','Dune']]){
const label=tag+'-'+id, s=async n=>{await a.settle();return a.state(label+'-'+n,obj)}
const pt=await a.p.locator('#'+id).evaluate(t=>{let b=t.getExtentOfChar(1),matrix=t.getScreenCTM(),p=new DOMPoint(b.x+b.width*.27,b.y+b.height*.51).matrixTransform(matrix);return {x:p.x,y:p.y,target:document.elementFromPoint(p.x,p.y)?.id,extent:[b.x,b.y,b.width,b.height],parent:t.parentNode.textContent,offset:t.parentNode.textContent.indexOf(t.textContent)}})
a.record(label+'-point',pt)
if(a.m){await a.ui('#tool_text');await a.point(pt.x,pt.y)}else await a.p.mouse.dblclick(pt.x,pt.y)
await s('clicked');await a.shot(label+'-clicked')
await a.type('Q');await s('typed');await a.shot(label+'-typed')
await a.ui('#tool_select');await a.save(label)
await a.undo();await s('restore');await a.redo();await s('redo');await a.undo();await s('restore2')
}
}
})
