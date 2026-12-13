const {play,scene,order,viewports,save,path,root}=require('./base.cjs'),{audit}=require('./audit.cjs')
async function readd(o){
 const {a,p,d,w,h,log,act,shot,btn,key,txt,touch,type,add}=o,{edit,change,wait,mode,expand,list,choose,go,note,current,raw,search,hist,surface,controls,firstTap,receive,focus,describe,titles}=audit(o)
 await receive(path.join(root,a,'1440x900-send','09-work.json'))
 await go('東');await act(current.getByRole('button',{name:'移除書籤'}));await wait(170);await shot('removed')
 await go('西');await shot('other');await surface('west after remove')
 await act(edit(1));await wait(325);await shot('revisit');log('revisit',await current.ariaSnapshot())
 console.log(d,(await current.ariaSnapshot()).match(/button ".+書籤"|button "復原移除"/)?.[0])
 const create=current.getByRole('button',{name:'加入書籤'})
 if(await create.isVisible()){await act(create);await wait(150);await note('東區只展示');await shot('recreated');await go('西');await raw('recreated-work',7,true)}
 else{await wait(6000);await shot('after-wait');log('after wait',await current.ariaSnapshot());if(await create.isVisible()){await act(create);await wait(145);await note('東區只展示');await shot('recreated');await go('西');await raw('recreated-work',7,true)}}
}
play(async b=>{await Promise.all([viewports[0],viewports[4]].map(async v=>{for(const a of order)await scene(b,a,v,'-readd',readd)}))})
