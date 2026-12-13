const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short,input,record,swipe,geom,edit,toggle,type,save,reach}=require('./actions.cjs')
const {ready,isEdit,done,exp,add,erase,choose,zone,relaunch,phoneEdit}=require('./flow.cjs')
const {measure,dump,inspect,layer,drag,plus,minus,home,probe}=require('./meter.cjs')
async function visibility(l){
 return await l.evaluate(el=>{
  let r=el.getBoundingClientRect(),top=0,bottom=innerHeight,scroller=null
  for(let z=el.parentElement;z;z=z.parentElement){
   let q=z.getBoundingClientRect(),ov=getComputedStyle(z).overflowY
   if(ov!=='visible'&&q.height>0){top=Math.max(top,q.top);bottom=Math.min(bottom,q.bottom)}
   if(!scroller&&['scroll','auto'].includes(ov)&&z.scrollHeight>z.clientHeight+1)scroller={top:q.top,bottom:q.bottom,scroll:z.scrollTop,max:z.scrollHeight-z.clientHeight}
  }
  let y1=Math.max(top,r.top),y2=Math.min(bottom,r.bottom)
  let x=Math.round(r.x+r.width/2),y=Math.round((y1+y2)/2)
  let hit=y2-y1>17&&el.contains(document.elementFromPoint(x,y))
  return {label:el.innerText,x,y,hit,visibleHeight:Math.max(0,y2-y1),top:r.top,bottom:r.bottom,scroller}
 })
}
async function touchRow(p,l,target){
 let q=await visibility(l); record(p,{action:'row-before',target,q})
 for(let i=1;!q.hit&&i<=5;i++){
  let box=q.scroller;if(!box)break
  let a=Math.max(0,box.top),b=Math.min(p.viewportSize().height,box.bottom),dir=(q.top+q.bottom)<(a+b)?1:-1
  let delta=Math.min(119,Math.floor(b-a-15)),base=dir>0?a+7:b-7
  if(delta<20)break
  await swipe(p,Math.floor(q.x),Math.floor(base),dir*delta)
  const old=q;q=await visibility(l);record(p,{action:'row-swiped',target,q})
  if(Math.abs(q.top-old.top)<1&&!q.hit)break
 }
 if(!q.hit){
  record(p,{action:'locator-row-retry',target,q})
  await l.tap()
 }else{await p.touchscreen.tap(q.x,q.y)}
 await sleep(510)
}
async function readRecord(p,a){
 let l=btn(p,/已固定/),name=input(p,'名稱'),note=input(p,'備註')
 if(await note.count()){
  return {kind:'editor',name:await name.inputValue(),note:await note.inputValue(),nameRect:await geom(name),noteRect:await geom(note),x:await input(p,'X').inputValue(),y:await input(p,'Y').inputValue()}
 }
 return {kind:'list',row:await visibility(l)}
}
async function test(open,a,i,dir){
 let p=await open(a,i),label=p.label,s=dir+'/'+label
 fs.mkdirSync(dir,{recursive:true});p.log=s+'-events.jsonl'
 let step=10
 try{
  let handoff='verify/'+a+'-09-handoff/'
  await load(p,path.resolve(handoff+fs.readdirSync(handoff)[0]))
  await inspect(p,s+'-10-received-first')
  dump(s+'-10-first-visible.json',await readRecord(p,a))
  await sleep(3110)
  await ready(p,s+'-10-still');dump(s+'-10-still-visible.json',await readRecord(p,a))
  await exp(p,s+'-10-received')
  step=11
  if(!await isEdit(p)){
   if(a==='V01'){
    let l=btn(p,'編輯')
    if(!(await visibility(l)).hit&&await btn(p,'展開清單').count()){await go(p,'展開清單');record(p,{action:'觸碰展開清單'})}
    await touchRow(p,l,'編輯')
   }else await touchRow(p,btn(p,/已固定/),'接線')
  }
  await ready(p,s+'-11-entry')
  await type(p,'備註','已複查，留 1 條\n線槽 🌿')
  await ready(p,s+'-11-typed')
  await toggle(p,false)
  await ready(p,s+'-11-unchecked')
  await save(p);await inspect(p,s+'-11-saved')
  await touchRow(p,btn(p,/補 3 個杯子/),'茶水台')
  await inspect(p,s+'-11-water')
  if(await isEdit(p))await done(p)
  await touchRow(p,btn(p,/已複查/),'回到接線')
  await inspect(p,s+'-11-return')
  if(await isEdit(p))await done(p)
  await inspect(p,s+'-11-phone-ready')
  const transfer=await exp(p,s+'-11-phone')
  const controls={}
  controls.base=await measure(p)
  await plus(p);controls.in=await measure(p);await minus(p);controls.out=await measure(p)
  await layer(p,'平面圖');controls.floor=await measure(p)
  await layer(p,'分區圖');controls.zones=await measure(p)
  await home(p);controls.home=await measure(p);await snap(p,s+'-11-home')
  dump(s+'-11-controls.json',controls)
  await p.context().close()
  step=12;p=await open(a);p.log=s+'-events.jsonl'
  await load(p,transfer);await inspect(p,s+'-12-received-first');await exp(p,s+'-12-received')
  if(await isEdit(p))await done(p)
  await choose(p,a,/晚場使用/);await inspect(p,s+'-12-reserve')
  if(await isEdit(p))await done(p)
  await exp(p,s+'-12-reserve','CSV')
  await exp(p,s+'-12-reserve')
  let cycle={before:await measure(p)}
  await plus(p);cycle.in=await measure(p);await drag(p);cycle.drag=await measure(p)
  await minus(p);cycle.out=await measure(p)
  dump(s+'-12-cycle.json',cycle)
  await ready(p,s+'-12-after')
  await exp(p,s+'-12-final')
  say('complete',label)
 }catch(e){say('FAIL',label,step,e.stack);if(!p.isClosed())await ready(p,s+'-fail-'+step)}
 if(!p.isClosed())await p.context().close()
}
run(async({open})=>{
 let args=process.argv.slice(3)
 for(const a of args.length?args:aliases)await Promise.all([1,2,3,4].map(i=>test(open,a,i,process.argv[2]||'verify')))
}).catch(e=>{console.error(e);process.exitCode=1})
