const {play,scene,order,viewports,input,save}=require('./base.cjs'),{tools}=require('./driver.cjs')
play(async b=>{await Promise.all(viewports.map(async v=>{for(const a of order)await scene(b,a,v,'',async o=>{
 const {p,d,w,h,log,shot,aria}=o,{open,edit,change,route,expand,mark,list,choose,note,current}=tools(o)
 await shot('initial')
 await open('載入 JSON');await expand();await change(edit(4),'7');await route();await expand()
 log('returned',{route:await p.getByText('冬日巡迴 📚',{exact:true}).count(),west:await edit(7).count()})
 await mark(7,'西區留兩本');await mark(1,'東區只展示');await list();await shot('list');await choose('西');await shot('before-note')
 await note('西區留三本');await shot('active');console.log(d,(await current.ariaSnapshot()).slice(-145))
})}))})
