const {batch}=require('./harness.cjs')
async function observe(c,label){
 await c.p.waitForTimeout(550)
 let row=await c.read(label,true)
 row.hit=await c.p.evaluate(()=>{
   const host=document.activeElement
   let input=host;while(input.shadowRoot?.activeElement)input=input.shadowRoot.activeElement
   const r=input.getBoundingClientRect()
   const visible=[]
   for(let x=Math.floor(r.left);x<Math.ceil(r.right);x++)if(document.elementFromPoint(x,r.top+r.height/2)===host)visible.push(x)
   return {id:host.id,value:input.value,box:[r.left,r.right],uncovered:[visible[0],visible[visible.length-1]],uncoveredWidth:visible.length}
 })
}
async function flow(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id');await observe(c,'initial')
 await c.key('End');await c.key('q');await observe(c,'appended')
 await c.key('Control+a');await c.p.keyboard.type('Elm');await observe(c,'replaced')
 await c.key('Tab');await observe(c,'class')
 await c.save('rename')
 await c.history('undo','rollback-one');await c.save('rename-undo')
 await c.history('redo','redo-one');const native=await c.save('rename-redo')
 await c.begin(native,'lagoon');await c.shape('Elm')
 await c.act('#elem_id input');await observe(c,'reloaded-click')
 await c.key('End');await c.key('r');await c.key('Tab')
 await c.save('renewed');await c.history('undo');await c.save('renewed-undo')
 await c.history('redo');await c.save('renewed-redo')
}
async function switchShape(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id');await c.shape('estuary')
 const s=await c.read('after-switch',true)
 if(s.focus==='elem_id'){
  await c.key('End');await c.key('v','suffix',true)
 }else{
  await c.key('ArrowRight','arrow',true)
 }
 await c.save('after-switch')
}
const jobs=[]
for (const v of ['v5','v4'])for(const i of [0,1,2]){
 if(v==='v5')jobs.push([v,i,'flow',flow])
 jobs.push([v,i,'switch',switchShape])
}
batch(jobs)
