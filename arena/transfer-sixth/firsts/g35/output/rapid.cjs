require('./harness.cjs')('gestures',async({p,touch,act,capture,check,log})=>{
  if(!touch)return;
  log.gestures=[];
  for(const delay of [0,80,200,400]){
    const b=await p.locator('#paper').boundingBox();
    const y=b.y+37*b.height/297;
    const session=await p.context().newCDPSession(p);
    const stroke=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x:b.x+x*b.width/210,y,id:0}]});
    await stroke('touchStart',153);
    for(let i=1;i<=6;i++)await stroke('touchMove',153-16*i);
    await stroke('touchEnd');
    const end=Date.now();
    await session.detach();
    await capture('drag-'+delay);
    if(delay)await new Promise(r=>setTimeout(r,delay));
    const elapsed=Date.now()-end;
    await act('#selected');
    await new Promise(r=>setTimeout(r,100));
    const first=await p.locator('#list').isVisible();
    check(first,'List opens after rapid drag and '+elapsed+'ms delay');
    if(!first){
      await new Promise(r=>setTimeout(r,300));
      await act('#selected');
      check(await p.locator('#list').isVisible(),'Second tap opens list');
    }
    log.gestures.push({delay,elapsed,first});
    await capture('list-'+delay);
    await act('#list button:first-child');
    await act('#undo');
  }
})
