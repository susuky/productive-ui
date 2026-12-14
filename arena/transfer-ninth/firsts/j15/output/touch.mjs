import {serve,sizes,ready} from './run.mjs';
async function touchLine(p,x,y,toX,toY) {
 const client=await p.context().newCDPSession(p);
 const send=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await send('touchStart',x,y);
 for(let i=1;i<=8;i++){ await p.waitForTimeout(45);await send('touchMove',x+(toX-x)*i/8,y+(toY-y)*i/8); }
 await p.waitForTimeout(130);
 await send('touchEnd');await client.detach();await p.waitForTimeout(350);
}

await serve(async open=>{
 const p=await open(sizes[1]);
 await ready(p);
 p.on('console',msg=>console.log(msg.text()));
 await p.evaluate(()=>{
   for(const t of ['pointerdown','pointerup','touchstart','touchend','pointercancel','click','mousedown','mouseup']){
     addEventListener(t,e=>console.log(t,e.target.getAttribute('data-testid')||e.target.tagName,e.clientX,e.clientY,e.pointerType),true);
   }
 });
 await p.getByTestId('tool-boxes').tap();
 await touchLine(p,39,185,210,295);
 for(const id of ['tool-arrow','tool-arrow','export-button','export-button']){
   await p.getByTestId(id).tap();
   console.log('state',await p.evaluate(()=>[window.__asciiflow__.getToolMode(),document.activeElement.textContent.slice(0,20)]));
 }
});
