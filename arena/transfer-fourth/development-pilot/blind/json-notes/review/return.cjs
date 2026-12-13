const {play,scene,order,viewports,input,save,fs,root,path}=require('./base.cjs'),{audit}=require('./audit.cjs')
async function receiveDesktop(o,[fw,fh]){
 const {a,p,d,w,h,log,act,shot,btn,key,txt}=o,{edit,change,wait,mode,expand,list,choose,go,note,current,raw,search,hist,surface,controls,firstTap,receive}=audit(o)
 const src=path.join(root,a,fw+'x'+fh,'11-updated.json')
 if(!fs.existsSync(src)){console.log(src,'not available');return}
 const received=await receive(src)
 if(!received.area.includes('西區已取一本')){console.log(d,'initial pending?',(await controls()).slice(-440));return}
 await go('東');await surface('12 east');await shot('12-east');await go('西');await surface('12 west');await shot('12-west')
 await raw('12-returned',8)
 const good=await firstTap('12-first',8,7,'end');if(good){await hist('12-desktop',[8,7]);await firstTap('12-reverse',7,8)}
 await mode('Code');await shot('12-code');await mode('Tree');await surface('12 return from code');await shot('12-return')
 await go('東');await surface('12 east after code');await go('西');await surface('12 west after code');await shot('12-west-again')
 await raw('12-rechecked',8)
 await search('12')
}
if(require.main===module)play(async b=>{await Promise.all(viewports.slice(1).map(async v=>{for(const a of order)await scene(b,a,viewports[0],'-from-'+v.join('x'),o=>receiveDesktop(o,v))}))})
module.exports={receiveDesktop}
