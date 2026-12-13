const {batch}=require('./harness.cjs')
async function slide(c,y=21){
 const cdp=await c.p.context().newCDPSession(c.p)
 const send=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
 const from=c.width-9,to=192
 const start=await c.p.evaluate(({x,y})=>{let elt=document.elementFromPoint(x,y);return [elt.tagName,elt.id,elt.title]}, {x:from,y})
 await send('touchStart',from)
 for(let i=1;i<=12;i++){await send('touchMove',from+(to-from)*i/12);await c.p.waitForTimeout(16)}
 await c.p.waitForTimeout(150);await send('touchEnd');await cdp.detach()
 await c.p.waitForTimeout(450)
 return {from,to,y,start}
}
async function drag(c){
 await c.begin()
 await c.shape('teak')
 const s=await c.read('before-swipe',true)
 for(let i=0;i<2;i++){
  const trace=await slide(c);const step=await c.read('gesture-'+(i+1),true);step.trace=trace
  if(step.undo>s.undo)break
 }
 const state=await c.read('before-save')
 await c.save('swipe')
 if(state.undo>s.undo){await c.history('undo','undo-swipe',true);await c.save('undo-gesture')}
}
async function afterField(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id')
 await c.key('Control+a');await c.insert('松灣5');await c.p.waitForTimeout(550)
 const s=await c.read('before-swipe',true)
 for(let i=0;i<2;i++){
  const trace=await slide(c);const step=await c.read('gesture-'+(i+1),true);step.trace=trace
  if(step.undo>s.undo)break
 }
 const state=await c.read('before-save')
 await c.key('End');await c.key('r','real-suffix',true);await c.key('Tab');await c.save('swipe')
 if(state.undo>s.undo){await c.history('undo','undo-suffix',true);await c.history('undo','undo-swipe',true);const f=await c.save('undo-gesture');await c.begin(f,'lagoon')}
}
const jobs=[]
for(const v of ['v5','v4'])for(const i of [1,2])jobs.push([v,i,'gesture',drag],[v,i,'gesture-id',afterField])
batch(jobs)
