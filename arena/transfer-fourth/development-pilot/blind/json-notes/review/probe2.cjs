const {play,scene,order,viewports,input,save}=require('./base.cjs'),{tools}=require('./driver.cjs')
play(async b=>{for(const a of order)await scene(b,a,viewports[4],'',async o=>{
 const {p,d,act,btn,txt,key,type,log,shot,aria}=o,{open,inspect,edit,change,wait}=tools(o)
 await open('載入 JSON');
 if(await btn(/全部展開|Expand all fields/).isVisible())await act(btn(/全部展開|Expand all fields/))
 console.log('row count',await edit(4).count())
 await change(edit(4),'7'); 
 await act(btn('Tree ▾'));await act(btn('Code'));await wait(220);await inspect('code');console.log((await aria()).slice(0,780))
})})
