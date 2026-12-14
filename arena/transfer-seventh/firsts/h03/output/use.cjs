const assert=require('node:assert/strict');
module.exports=async function drive(p,width){
 const phone=width<500;
 const key=k=>p.keyboard.press(k);
 const sleep=ms=>p.waitForTimeout(ms);
 const touch=phone?await p.context().newCDPSession(p):null;
 async function menu(i,j,k){
  await p.act('#main_menu_0_'+i);await p.act('#main_menu_1_'+j);
  if(k!=null)await p.act('#main_menu_2_'+k)
 }
 async function open(file){
  await p.choose(()=>phone?menu(0,2,0):key('o'),file);
  console.log('open',await p.snap())
 }
 async function swipe(selector,x,y,X,Y,steps=14,cancel=false){
  const b=await p.locator(selector).boundingBox();
  const start={x:b.x+x*b.width,y:b.y+y*b.height},end={x:b.x+X*b.width,y:b.y+Y*b.height};
  if(phone){
   const send=(type,point)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{...point,id:0,radiusX:2,radiusY:2,force:1}]:[]});
   await send("touchStart",start);
   for(let i=1;i<=steps;i++)await send("touchMove",{x:start.x+(end.x-start.x)*i/steps,y:start.y+(end.y-start.y)*i/steps});
   await send(cancel?'touchCancel':'touchEnd')
  }else{
   await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(end.x,end.y,{steps});await p.mouse.up()
  }
  await sleep(100);
  return {b,start,end}
 }
 async function tabs(id){
  let visits=[];
  for(let i=0;i<75;i++){
   let current=await p.evaluate(()=>document.activeElement?.id);
   if(current===id)return visits;
   visits.push(current);await key('Tab')
  }
  throw Error('Cannot tab to '+id+' via '+visits.join(','))
 }
 async function select(id){
  if(phone)return p.act('#'+id);
  console.log('Tab to',id,await tabs(id));await key('Enter')
 }
 async function view(name){
  if(phone)return p.act('[data-proof='+name+']');
  for(let i=0;i<14;i++){
    if(await p.evaluate(()=>document.activeElement.dataset.proof)===name)return key('Enter');
    await key('Tab')
  }
  throw Error('view '+name)
 }
 async function saveAs(name,format){
  const json=format==='JSON';
  if(phone)await menu(0,json?6:5);else await key(json?'Shift+s':'s');
  await p.locator('#pop_data_name').waitFor();
  await sleep(120);
  await p.shot(name+'-dialog');
  assert.ok((await p.locator('#popup-tr-type input:checked').inputValue()).startsWith(format));
  await p.dl(()=>phone?p.act('[data-id=popup_ok]'):key('Enter'),name+'-'+width+(json?'.json':'.png'));
  await sleep(150)
 }
 return {phone,key,sleep,menu,open,swipe,tabs,select,view,saveAs}
}
