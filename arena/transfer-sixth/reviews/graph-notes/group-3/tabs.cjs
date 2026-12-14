const {run,origin,east,west}=require('./common.cjs')
const {graph}=require('./workflow.cjs')
async function to(t,target,reverse=false){
 for(let i=0;i<42;i++){
  const active=await t.p.evaluate(()=>{
   const el=document.activeElement
   return {id:el.id,tag:el.tagName,name:el.getAttribute('aria-label'),node:el.matches('g.node')?el.querySelector('title').textContent:null,cls:el.getAttribute('class')}
  })
  t.event('focused',active)
  if(active.node===target||active.id===target)return
  if(active.cls==='ace_text-input')throw Error('Tab reached editor')
  await t.key(reverse?'Shift+Tab':'Tab')
 }
 throw Error('Tab did not reach '+target)
}
run(process.argv[2]||'tabs-replay',async t=>{
 await t.init(origin+'/site/index.html')
 await t.dotInput(graph);await t.toGraph();await t.select('east');await t.note(east)
 await to(t,'west',true);await t.shot('01-west-focus');await t.key('Enter');await t.pause(180);await t.shot('02-west-selected')
 await to(t,'note');await t.shot('03-note');await t.type(west);await t.pause(300);await t.shot('04-west-written')
 await to(t,'east',true);await t.key('Space');await t.pause(240);await t.shot('05-east-selected')
 await to(t,'note');await t.shot('06-east-note')
})
