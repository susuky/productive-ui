const {main,path,ROOT}=require('./lib.cjs')
const {drag}=require('./core.cjs')
main(process.argv[2]||'touch',async t=>{
 const {open,q,inspect,alias,rec,hit,download,mobile,setSite}=t
 if(!mobile)return
 const origins=alias==='Y17'?['original/product',alias]:[alias]
 rec.drags=[]
 for(const origin of origins){
  const tag=origin===alias?'new':'original'
  setSite(path.join(ROOT,origin))
  await open()
  await inspect(tag+'-start',true)
  const matrix=await q('#paper').evaluate(x=>({scale:x.getScreenCTM().a,action:getComputedStyle(x).touchAction,itemAction:getComputedStyle(x.querySelector('[data-id]')).touchAction}))
  const log=t.p.evaluate(()=>new Promise(resolve=>{
   const points=[]
   const inspect=e=>{
     points.push([e.type,e.clientX,e.clientY,e.pointerType])
     if(e.type==='pointerup'||e.type==='pointercancel')resolve(points)
   }
   for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])document.addEventListener(type,inspect,true)
   setTimeout(()=>resolve(points),2000)
  }))
  await drag(t,'#paper [data-id="studio-20"]',56,48)
  const points=await log
  const state=await inspect(tag+'-end',true)
  const result={tag,matrix,points,requestedPx:[56,48],translatedPx:[(state.geometry.x-12)*matrix.scale,(state.geometry.y-12)*matrix.scale]}
  rec.drags.push(result);console.log(alias,t.width,tag,points.at(-1),result.translatedPx)
  await download('#export',tag+'-drag.json')
  if(await q('details[open]').count())await hit('summary')
  if(!state.undoDisabled)await hit('#undo')
  await inspect(tag+'-undo',true)
 }
})
