const {play,scene,order,viewports,input,save,fs,root,path}=require('./base.cjs'),{audit}=require('./audit.cjs')
async function phone(o){
 const {a,p,d,w,h,log,act,shot,btn,key,txt}=o,{edit,change,wait,mode,expand,mark,list,choose,go,note,current,raw,search,hist,surface,controls,firstTap,receive}=audit(o)
 const src=path.join(root,a,'1440x900-send','09-work.json')
 const received=await receive(src)
 if(!received.area.includes('西區留三本')){console.log(d,'initial pending?',(await controls()).slice(-440));return}
 await list();await shot('11-bookmarks');await choose('東');await surface('11 east');await shot('11-east')
 await go('西');await surface('11 west')
 const good=await firstTap('11-first',7,8)
 if(!good){console.log(d,'first tap failed');await surface('11 retry');if(await edit(7).count())await change(edit(7),'8');else return}
 await note('西區已取一本');await surface('11 before export');await shot('11-edited');await raw('11-updated',8,true)
 await hist('12-phone',[7,8])
 let reverse=await firstTap('12-correct',8,7,'end');if(reverse)await firstTap('12-back',7,8,'end')
 await mode('Code');await shot('12-code');await mode('Tree');await surface('12 return from code');await shot('12-return')
 await go('東');await surface('12 east after code');await go('西');await surface('12 west after code');await shot('12-west')
 await raw('12-phone',8)
 await search('12')
}
if(require.main===module)play(async b=>{await Promise.all(viewports.slice(1).map(async v=>{for(const a of order)await scene(b,a,v,'',phone)}))})
module.exports={phone}
