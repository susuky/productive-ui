const fs = require('fs');
module.exports=async (start,width)=>{
const browser=await start(width);
const {p,phone,hit,shot,context,file}=browser;
const send=phone?await context.newCDPSession(p):null;
const click=s=>hit(p.locator(s));
const key=k=>p.keyboard.press(k);
const wait=(ms=120)=>p.waitForTimeout(ms);
async function drag(elem,left,top,right,bottom,steps=16) {
 const r=await p.locator(elem).boundingBox();
 for (let n=0;n<=steps;n++){
  const x=Math.round(r.x+r.width*(left+(right-left)*n/steps)), y=Math.round(r.y+r.height*(top+(bottom-top)*n/steps));
  if(phone)await send.send('Input.dispatchTouchEvent',{type:n===0?'touchStart':'touchMove',touchPoints:[{x,y,id:0}]});
  else{await p.mouse.move(x,y);if(n===0)await p.mouse.down()}
 }
 if(phone)await send.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); else await p.mouse.up();
 await wait();
}
async function nativeOpen(path,keyboard=false) {
 if(!keyboard){
 await click('#main_menu_0_0');await click('#main_menu_1_2');await file(()=>click('#main_menu_2_0'),path)
 }else{
 await key('Tab');console.log('tab',await p.evaluate(()=>document.activeElement.id));
 await key('ArrowDown');await key('ArrowDown');await key('ArrowRight');await wait(150);await file(()=>key('Enter'),path)
 }
}
const state=()=>p.evaluate(()=>({history:State.action_history.map(h=>h.action_id),index:State.action_history_index,width:AppConfig.WIDTH,height:AppConfig.HEIGHT,zoom:AppConfig.ZOOM,layer:AppConfig.layer.id,tool:AppConfig.TOOL.name,layers:AppConfig.layers.map(l=>[l.id,l.type,l.visible,l.name,l.data?.length]),focus:document.activeElement.id,notice:document.querySelector('#notice')?.innerText}));
const snap=async n=>{await wait();console.log(n,await state());await shot(n)};
const dl=async (action,name)=>{const [download]=await Promise.all([p.waitForEvent('download'),action()]);console.log('download',download.suggestedFilename());await download.saveAs('output/'+width+'-'+name);return 'output/'+width+'-'+name};
const menuSave=async(project,name)=>{await click('#main_menu_0_0');await click(project?'#main_menu_1_6':'#main_menu_1_5');await wait(220);await shot(project?'json-dialog':'png-dialog'); console.log('dialog',await p.locator('#popups').innerText());return await dl(()=>hit(p.locator('#popups .buttons button').first()),name)};
return {...browser,click,key,wait,nativeOpen,drag,state,snap,dl,menuSave}
}
