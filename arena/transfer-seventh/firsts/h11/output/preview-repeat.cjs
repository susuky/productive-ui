require('./harness.cjs')(async(visit,assert,fs)=>{
 for(const [w,h] of [[320,480],[390,640]]){
  const p=await visit(w,h),tap=selector=>p.locator(selector).tap(),cdp=await p.context().newCDPSession(p);
  await tap('article[data-id=R03] .choose');
  const b=await p.locator('.band.active .end').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
  for(let i=0;i<4;i++){
   const event=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{id:1,x,y,radiusX:3,radiusY:3,force:.6}]:[]});
   await event('touchStart',x);
   for(let n=1;n<=8;n++)await event('touchMove',x-n*8);
   await event('touchEnd');
   await p.waitForTimeout(85);
   await tap('#preview');await p.waitForTimeout(260);
   const value=await p.locator('audio').evaluate(a=>[a.currentTime,a.paused]);
   console.log(w,i,'after crossed endpoint then quick Preview',value);
   if(!value[1])await tap('#preview');
   await p.waitForTimeout(250);
  }
  await p.context().close();
 }
});
