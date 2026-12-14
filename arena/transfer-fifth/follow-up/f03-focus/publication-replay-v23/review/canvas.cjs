const {run}=require('./run.cjs'),{enter,events}=require('./touch.cjs')
run('canvas',async a=>{
const s=async l=>{await a.settle();return a.state(l,'foam')}
await a.open();await events(a);await enter(a,'foam');await a.keys('Home','ArrowRight');await a.ime('ㄅ');await a.commit('貝');await s('committed')
await a.ui('#tool_select');await a.pick('ice');await s('canvas')
for(let mod of ['Control','Meta']){for(let key of ['z','y','z','Shift+z']){await a.keys(mod+'+'+key);await s(mod+key)}}
await a.pick('ice');await a.field('elem_id','ice_next');await a.keys('Tab');await a.pick('sky');await a.keys('ArrowDown');await s('tab-arrow')
await a.field('elem_class','mooncast');await a.keys('Enter');await a.pick('ice_next');await a.keys('ArrowRight');await s('enter-arrow')
await a.field('selected_x','26.98');await a.keys('Tab');await a.pick('sky');await a.keys('ArrowRight');await s('coordinate-arrow')
await a.undo();await a.redo();await a.pick('ice_next');await a.keys('ArrowDown');await s('pointer-arrow')
await a.save('focus')
})
