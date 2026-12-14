const {delay,path,read,write}=require('./runner.cjs')
const {isDeepStrictEqual:eq}=require('node:util')
async function gesture(a,s,dir,part,index,before){
 const {p,phone,log,L,shot}=s
 const selector={W30:['#move','#left','#right'],W32:['.move[aria-pressed=true]','.handle.start','.handle.end'],W14:['#move-handle','#start-handle','#end-handle'],W25:['button.body[aria-label^="Move R04"]','.handle.left','.handle.right']}[a][index]
 const box=await L(selector).boundingBox()
 if(!box)throw Error('No handle '+selector)
 const delta=[-7000,-1500,1200][index]
 // 觀察在產品收到 pointerup 前的實際圖軸，特別保留手指移到邊界後的捲動。
 const instrument=await p.evaluateHandle(()=>{
  const ev=[],listeners=[],targets=[],seen=new WeakSet(),canvas=document.querySelector('#peaks,canvas#waveform')
  const axis=()=>{
   let r=canvas.getBoundingClientRect(),mini=document.querySelector('#mini'),start=0,span=20000,detail=null
   if(mini?.getBoundingClientRect().width){
    const w=document.querySelector('#window'),m=mini.getBoundingClientRect(),b=w.getBoundingClientRect()
    start=Math.round(parseFloat(w.style.left)*200)
    span=Math.round(parseFloat(w.style.width)*200)
    detail={overviewX:m.x,overviewWidth:m.width,windowX:b.x,windowWidth:b.width,windowLeft:w.style.left,width:w.style.width,ruler:document.querySelector('#ruler').innerText}
   }
   return {left:r.left,right:r.right,width:r.width,top:r.top,bottom:r.bottom,originMs:start,spanMs:span,endMs:start+span,zoom:20000/span,scrollX,scrollY,scale:visualViewport.scale,detail}
  }
  let down=false
  for(let name of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup']){
   const handler=e=>{
    if(seen.has(e))return
    seen.add(e)
    if(name==='touchstart'){
     // The product may replace this element during pointerup. Also observe the original target.
     for (const [type,fn] of listeners.filter(([n])=>n==='touchend'||n==='touchcancel')){
      e.target.addEventListener(type,fn,{capture:true,passive:true})
      targets.push([e.target,type,fn])
     }
    }
    if(name==='pointerdown')down=true
    if(!down)return
    let q=e.changedTouches?.[0]||e
    const record={type:e.type,t:performance.now(),trusted:e.isTrusted,x:q.clientX,y:q.clientY,id:q.identifier??q.pointerId,kind:e.pointerType,target:e.target.id||e.target.className,touches:e.touches?.length}
    if(/^pointer/.test(name))record.axis=axis()
    ev.push(record)
   }
   window.addEventListener(name,handler,{capture:true,passive:true});listeners.push([name,handler])
  }
  return {axis,stop:()=>{for(let [el,type,fn] of targets)el.removeEventListener(type,fn,true);for(let [name,handler] of listeners)window.removeEventListener(name,handler,true);return ev}}
 })
 const axis=await instrument.evaluate(x=>x.axis())
 const start={x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)}
 if(start.y<1||start.y>=s.size[1])throw Error('Control outside initial viewport '+JSON.stringify({start,axis}))
 let to=Math.round(start.x+delta*axis.width/axis.spanMs)
 const pan=phone&&a==='W30'&&index===0
 if(pan)to=Math.ceil(axis.left+5)
 to=Math.min(s.size[0]-3,Math.max(3,to))
 const input=[],cdp=phone?await s.c.newCDPSession(p):null
 const move=async(kind,x)=>{
  const y=start.y+((phone&&kind==='move'&&Math.abs(to-start.x)<=17&&['W14','W25'].includes(a))?Math.round(18*Math.sin(Math.PI*(x-start.x)/(to-start.x))):0)
  if(phone){
   let type=({start:'touchStart',move:'touchMove',end:'touchEnd'})[kind],touchPoints=kind==='end'?[]:[{x,y,id:1,radiusX:2,radiusY:2,force:0.8}]
   input.push({type,touchPoints,utc:Date.now()})
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  }else{
   input.push({kind,x,y,utc:Date.now()})
   if(kind==='start'){await p.mouse.move(x,y);await p.mouse.down()}
   if(kind==='move')await p.mouse.move(x,y)
   if(kind==='end')await p.mouse.up()
  }
 }
 await move('start',start.x)
 let points=phone?8:14
 for(let i=1;i<=points;i++){await delay(phone?7:12);await move('move',Math.round(start.x+(to-start.x)*i/points))}
 if(pan){
  const targetOrigin=axis.originMs+delta-(to-start.x)*axis.spanMs/axis.width
  const reach=Math.round(targetOrigin/200)*200
  const until=Date.now()+5000
  while(Date.now()<until){const now=await instrument.evaluate(x=>x.axis());if(now.originMs<=reach)break;await delay(20)}
 }
 await move('end',to)
 const events=await instrument.evaluate(x=>x.stop());await instrument.dispose();if(cdp)await cdp.detach()
 await delay(300)
 const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')))
 const state=after?.regions?after:after?.session
 const down=events.find(e=>e.type==='pointerdown'),up=events.find(e=>e.type==='pointerup')
 const post=state?.regions?.find(r=>r.id==='R04')
 const pre=before.regions.find(r=>r.id==='R04')
 const trial={part,selector,box,axis,delta,pan,snap:'無吸附選項或宣告格線，依可見連續時間軸計算',input,events,pre,post,state}
 if(down&&up&&post){
  const time=e=>e.axis.originMs+(e.x-e.axis.left)*e.axis.spanMs/e.axis.width
  const dx=Math.round(time(up)-time(down))
  const expected=[pre.startMs+(index===2?0:dx),pre.endMs+(index===1?0:dx)]
  const error=[post.startMs-expected[0],post.endMs-expected[1]]
  const epsilon=Math.ceil(up.axis.spanMs/up.axis.width)
  const invariant=index===0?post.endMs-post.startMs===2300:index===1?post.endMs===pre.endMs:post.startMs===pre.startMs
  const others=arr=>arr.filter(r=>r.id!=='R04').sort((x,y)=>x.id.localeCompare(y.id))
  const unchanged=eq(others(state.regions),others(before.regions))
  const eventTypes=events.map(e=>e.type)
  const names=phone?['touchstart','touchmove','touchend']:['pointerdown','pointermove','pointerup']
  const complete=(phone||[down,up].every(x=>x.kind==="mouse"))&&names.every(n=>eventTypes.includes(n))&&events.filter(e=>e.type===names[1]).length>=2&&events.every(e=>e.trusted)&&(!phone||events.filter(e=>/^touch/.test(e.type)).every(e=>e.id===events.find(k=>k.type==='touchstart').id&&e.touches===(e.type==='touchend'?0:1)))
  Object.assign(trial,{downX:down.x,upX:up.x,downTimeMs:time(down),upTimeMs:time(up),mappedDeltaMs:dx,rawMappedTarget:expected,expected,epsilon,error,invariant,unchanged,complete,pass:complete&&unchanged&&invariant&&error.every(x=>Math.abs(x)<=epsilon)&&post.startMs>=0&&post.startMs<post.endMs&&post.endMs<=20000})
 }
 write(path.join(dir,part+'.json'),trial)
 await shot(part,120)
 let result={part,down:down?.x,up:up?.x,origins:[down?.axis.originMs,up?.axis.originMs],expected:trial.expected,observed:[post?.startMs,post?.endMs],epsilon:trial.epsilon,error:trial.error,pass:trial.pass}
 log.push(result);console.log(a,s.size[0],JSON.stringify(result))
 if(!post)throw Error('No persisted R04 after gesture')
 return state
}
module.exports={gesture}