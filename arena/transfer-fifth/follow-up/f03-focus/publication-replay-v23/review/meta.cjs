const {run}=require('./run.cjs')
run('meta',async a=>{
let s=async label=>{await a.settle();return a.state(label)}
await a.open();await a.pick('ice');await s('before')
for(let [id,val,key] of [['elem_id','sky','Enter'],['elem_id','tidal_'+a.w,'Tab'],['elem_class','salt71','Enter'],['selected_x','31.375','Tab']]){
let prefix=id+val;let prev=await s('before '+prefix)
await a.field(id,val);await a.keys(key);let now=await s('after '+prefix)
if(now.history[0]>prev.history[0]){await a.undo();await s('undo '+prefix);await a.redo();await s('redo '+prefix)}
await a.pick('sky');await a.keys('ArrowLeft');await s('shift '+prefix)
await a.pick(now.shape.ice?'ice':'tidal_'+a.w)
}
await a.shot('meta');await a.save('meta')
if(a.m){await s('before-swipe');await a.drag(137,17,18,17);await a.drag(151,17,23,17);await s('after-swipe')}
await a.pick('sky');await a.keys('ArrowDown');await s('move1');await a.undo();await s('mouse-undo');await a.redo();await s('mouse-redo');await a.keys('ArrowLeft');await s('move2')
let route=[]
for(let i=0;i<100;i++){await a.keys('Tab');let k=await a.p.evaluate(()=>document.activeElement.id||document.activeElement.tagName);route.push(k);if(k==='tool_undo')break}
a.record('tab',{route});await s('focus-undo')
if(route.at(-1)==='tool_undo'){await a.keys('Enter');await s('keyboard-undo');await a.keys('Space');await s('keyboard-undo2');await a.keys('Tab');await s('focus-redo');await a.keys('Space');await s('keyboard-redo');await a.keys('Enter');await s('keyboard-redo2');await a.keys('Escape','ArrowRight');await s('exit-move')}
await a.save('key','save')
})
