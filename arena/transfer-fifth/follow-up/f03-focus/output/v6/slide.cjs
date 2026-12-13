async function slide(c,y=21,from=c.width-9,to=192){
 const cdp=await c.p.context().newCDPSession(c.p)
 const send=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
 const start=await c.p.evaluate(({x,y})=>{let elt=document.elementFromPoint(x,y);return [elt.tagName,elt.id,elt.title]}, {x:from,y})
 await send('touchStart',from)
 for(let i=1;i<=12;i++){await send('touchMove',from+(to-from)*i/12);await c.p.waitForTimeout(16)}
 await c.p.waitForTimeout(150);await send('touchEnd');await cdp.detach()
 await c.p.waitForTimeout(450)
 return {from,to,y,start}
}
module.exports=slide
