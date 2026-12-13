require('./runner.cjs')(async ({width,p,phone,press})=>{
  if(!phone)return;
  const cdp=await p.context().newCDPSession(p);
  await p.evaluate(()=>{
    window.events=[];
    for (const name of ['pointerdown','pointermove','pointerup','lostpointercapture','pointercancel','touchend','touchmove']){
      document.addEventListener(name,e=>events.push([name,e.clientX||e.changedTouches?.[0].clientX,Math.round(e.timeStamp),document.querySelector('[name=x]').value]),true);
    }
  });
  for (let pace of [0,30]){
    const r=await p.locator('#paper').boundingBox();
    const x=n=>r.x+n*r.width/210,y=n=>r.y+n*r.height/297;
    const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
    await touch('touchStart',[{x:x(45),y:y(32),id:1}]);
    for(let i=1;i<=5;i++){await touch('touchMove',[{x:x(45+4*i),y:y(32),id:1}]);if(pace)await p.waitForTimeout(pace)}
    await touch('touchEnd',[]);
    await p.waitForTimeout(100);
    console.log(width,pace,x(45),x(65),await p.evaluate(()=>[...events,document.querySelector('[name=x]').value]));
    await press('#undo');await p.evaluate(()=>events.length=0);
  }
  await cdp.detach();
})
