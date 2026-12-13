const {batch}=require('./harness.cjs')
async function observe(c,label){
 await c.p.waitForTimeout(550)
 let row=await c.read(label,true)
 row.hit=await c.p.evaluate(()=>{
   const host=document.activeElement
   let input=host;while(input.shadowRoot?.activeElement)input=input.shadowRoot.activeElement
   const r=input.getBoundingClientRect()
   const visible=[]
   for(let x=Math.floor(r.left);x<Math.ceil(r.right);x++)if(document.elementFromPoint(x,r.top+r.height/2)===host)visible.push(x)
   return {id:host.id,value:input.value,box:[r.left,r.right],uncovered:[visible[0],visible[visible.length-1]],uncoveredWidth:visible.length}
 })
}

async function swipe(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id')
 await c.key('Control+a');await c.insert('松灣5');await observe(c,'zh')
 const cdp=await c.p.context().newCDPSession(c.p)
 const drag=async (from,to)=>{
  const send=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:21}]:[]})
  await send('touchStart',from)
  for(let i=1;i<=12;i++){await send('touchMove',from+(to-from)*i/12);await c.p.waitForTimeout(16)}
  await c.p.waitForTimeout(150);await send('touchEnd')
 }
 for(let i=0;i<8;i++){
  const last=c.row.events.at(-1).hit
  if(!last || last.uncoveredWidth>=80)break
  const shift=last.box[0]-(c.width===320?203:225)
  if(shift>0)await drag(c.width-9,Math.max(192,c.width-9-shift-14))
  else await drag(192,Math.min(c.width-9,192-shift+14))
  await observe(c,'drag-'+(i+1))
 }
 await cdp.detach()
 await c.key('End');await c.key('r','suffix',true);await c.key('Tab');await c.save('recovered')
}
batch([['v5',1,'swipe',swipe],['v5',2,'swipe',swipe]])
