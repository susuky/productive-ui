const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short,input,record,swipe,geom}=require('./actions.cjs')
const {ready,isEdit,done,exp,add,erase,choose,zone,relaunch,phoneEdit}=require('./flow.cjs')
const {measure,dump,inspect,layer,drag,plus,minus,home,probe}=require('./meter.cjs')
run(async({open})=>{
 for(let a of ['V10']){
  await Promise.all(sizes.map(async(_,i)=>{
   if(![2,4].includes(i))return;let p=await open(a,i),s='remeasure2/'+p.label+'-controls',out={}
   p.log=s+'.jsonl'
   try{
    out.initial=await measure(p);await plus(p);out.in=await measure(p)
    await minus(p);out.out=await measure(p)
    await plus(p);out.beforeDrag=await measure(p)
    await drag(p);out.drag=await measure(p)
    await p.locator('#map').focus();await p.keyboard.press('ArrowRight');await sleep(550);out.key=await measure(p)
    await layer(p,'分區圖');out.zones=await measure(p)
    await home(p);out.home=await measure(p);await snap(p,s+'-home')
    await layer(p,'平面圖');out.floor=await measure(p)
    let m=out.floor.rect
    out.event=await probe(p,Math.round(m.left+m.width*.65),Math.round(m.top+m.height*.35))
    out.read=await measure(p);await ready(p,s+'-read')
    say(p.label,out.initial.version,out.initial.view.zoom,out.in.view.zoom,out.out.view.zoom,'drag',out.beforeDrag.view.center,out.drag.view.center,'key',out.key.view.center,out.zones.view.layer,out.home.view.center,out.floor.view.layer,out.event?.lng,out.read.position,out.read.positionVisible)
   }catch(e){say('FAIL',p.label,e.message);out.error=e.stack;await ready(p,s+'-failed')}
   dump(s+'.json',out);await p.context().close()
  }))
 }
}).catch(e=>{console.error(e);process.exitCode=1})
