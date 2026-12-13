const {prepare,run}=require('./ops.cjs')
run(async o=>{
let {p,id,shot,b,text,a11y,mobile,doIt,wait}=o,{ui,load,expand,update,mode,changeRoute,select,focus}=prepare(o)
await load();await expand();await update('4','7');console.log('west tree',await p.getByRole('cell',{name:'7',exact:true}).count());await changeRoute();console.log('route',await p.getByRole('cell',{name:'冬日巡迴 📚',exact:true}).count());await select(7);await doIt(b('加入書籤'));await wait();await ui()
await shot('note');console.log((await text()).split('contact').pop().slice(0,180))
})
