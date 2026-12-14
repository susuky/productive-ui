module.exports=async function touch(p,sel,dx,dy=0,cancel=false){
 const s=await p.context().newCDPSession(p),{x,y,width,height}=await p.locator(sel).boundingBox(),px=x+width/2,py=y+height/2;
 const move=(type,t)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:t==null?[]:[{x:px+dx*t,y:py+dy*t,id:3}]});
 await move('touchStart',0);for(let i=1;i<=6;i++)await move('touchMove',i/6);
 await move(cancel?'touchCancel':'touchEnd');await s.detach();await p.waitForTimeout(80)
}
