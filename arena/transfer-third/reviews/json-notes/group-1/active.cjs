const {run,prepare,fs}=require('./ops.cjs')
const active=async o=>{
const {p,id,shot,b,text,base,doIt,wait}=o,{ui,load,expand,select,update,changeRoute,mark,note,jump,notes}=prepare(o)
await load();await shot('initial');await expand();await update(4,7)
if(!await p.getByRole('cell',{name:'7',exact:true}).count())throw Error('west 7 absent')
await changeRoute()
if(!await p.getByRole('cell',{name:'冬日巡迴 📚',exact:true}).count())throw Error('route absent')
await mark('west','西區留兩本');await mark('east','東區只展示')
await jump('west')
if(await notes.inputValue()!=='西區留兩本'){await ui();throw Error('west note absent')}
await note('西區留三本');await shot('active');fs.writeFileSync(base+'-active.txt',(await text())+'\n筆記 '+await notes.inputValue());console.log('active OK')
}
if(require.main===module)run(active)
module.exports=active
