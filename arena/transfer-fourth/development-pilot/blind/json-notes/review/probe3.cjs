const {play,scene,order,viewports,input,save}=require('./base.cjs'),{tools}=require('./driver.cjs')
play(async b=>{for(const a of order)await scene(b,a,viewports[4],'',async o=>{
 const {p,d,act,btn,txt,key,type,log,shot,aria,add}=o,{open,inspect,edit,change,wait,route,expand}=tools(o)
 await open('載入 JSON');await expand(); await change(edit(4),'7');await route();await expand()
 console.log(a,await txt('冬日巡迴 📚').count(),await edit(7).count())
 await act(edit(7));await wait();await act(btn('加入書籤'));await wait();await inspect('added')
 console.log((await aria()).slice(-660))
})})
