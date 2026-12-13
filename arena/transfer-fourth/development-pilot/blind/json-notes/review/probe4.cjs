const {play,scene,order,viewports,input,save}=require('./base.cjs'),{tools}=require('./driver.cjs')
play(async b=>{await Promise.all([4,0].map(async i=>{for(const a of order)await scene(b,a,viewports[i],'',async o=>{
 const {p,d,act,btn,txt,key,type,log,shot,aria,add}=o,{open,inspect,edit,change,wait,route,expand,mark,list}=tools(o)
 await open('載入 JSON');await expand(); await change(edit(4),'7');await route();await expand()
 console.log(a,await txt('冬日巡迴 📚').count(),await edit(7).count())
 await mark(7,'西區留兩本');await mark(1,'東區只展示');await list();await inspect('list')
})}))})
