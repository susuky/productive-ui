const {prepare,run}=require('./ops.cjs')
run(async o=>{
let {p,id,shot,b,text,a11y,mobile,doIt,wait}=o,{ui,load,expand,update,mode}=prepare(o)
if(mobile){await doIt(b(id==='V29'?'JSON':'檔案'));await ui()}
await load();await shot('initial');await expand();await update('4','7');console.log((await text()).split('contact').pop().slice(0,120));await mode('Code');await ui();console.log((await a11y()).split('\n').filter(x=>x.includes('route')||x.includes('Duty')).slice(0,3));
await shot('code')
})
