module.exports=async ({page,mobile,pause},el,x,y,u,v,steps=12)=>{
  const b=await page.locator(el).boundingBox();
  if(!b)throw Error('No box: '+el);
  const at=(x,y)=>({x:Math.round(b.x+x*b.width),y:Math.round(b.y+y*b.height)});
  const from=at(x,y),to=at(u,v);
  if(!mobile){
    await page.mouse.move(from.x,from.y);
    await page.mouse.down();
    await page.mouse.move(to.x,to.y,{steps});
    await page.mouse.up();
  }else{
    const s=await page.context().newCDPSession(page);
    const send=(type,point)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{...point,id:1}]:[]});
    await send('touchStart',from);
    await pause(40);
    for(let i=1;i<=steps;i++){
      await send('touchMove',at(x+(u-x)*i/steps,y+(v-y)*i/steps));
      await pause(15);
    }
    await send('touchEnd');
    await s.detach();
  }
  await pause(150);
  return {box:b,from,to};
};
