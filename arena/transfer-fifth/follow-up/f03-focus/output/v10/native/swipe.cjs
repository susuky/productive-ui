async function swipe(p,x,y,dx,dy=0,ms=340){
 const c=await p.context().newCDPSession(p)
 const finger=(type,k)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx*k,y:y+dy*k,id:0,radiusX:3,radiusY:3,force:0.7}]})
 await finger('touchStart',0)
 for(let k=1;k<=14;k++){
   await p.waitForTimeout(ms/14)
   await finger('touchMove',k/14)
 }
 await p.waitForTimeout(145)
 await finger('touchEnd',1)
 await c.detach()
 await p.waitForTimeout(190)
}
async function ime(p,t){
 const c=await p.context().newCDPSession(p)
 for(const frag of ['ㄊ','ㄊㄞˊ','臺',t]){
  await c.send('Input.imeSetComposition',{text:frag,selectionStart:frag.length,selectionEnd:frag.length})
  await p.waitForTimeout(35)
 }
 await c.send('Input.insertText',{text:t})
 await c.detach()
}
module.exports={swipe,ime}
