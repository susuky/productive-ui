const {play,inputs,write,settle}=require('./common.cjs');
const path=require('path');
async function controls(w){
 const {p,mobile,ctx,alias:a,dir,log,snap}=w;
 const wait=t=>p.waitForTimeout(t);
 const role=(name,arg,base=p)=>base.getByRole(name,{name:arg,exact:typeof arg==='string'});
 const btn=(name,base)=>role('button',name,base);
 const dialog=p.getByRole('dialog');
 const phone=mobile?await ctx.newCDPSession(p):null;
 const focus=()=>p.evaluate(()=>{const e=document.activeElement;return {label:e.getAttribute('aria-label')||e.tagName,value:e.value,selection:[e.selectionStart,e.selectionEnd],scroll:scrollY}});
 const bounds=async l=>{await l.waitFor({state:'visible'});return l.boundingBox()};
 const swipe=async (down,attempt=0,short=false)=>{
  const {width,height}=p.viewportSize(),x=Math.round(width*[.21,.02,.51,.94][attempt%4]),y1=Math.round(height*(down?.79:short?.45:.27)),y2=Math.round(height*(down?(short?.48:.27):.79));
  const send=(type,y)=>phone.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  let before=await p.evaluate(()=>scrollY);
  await send('touchStart',y1);
  for(let i=1;i<=6;i++){await send('touchMove',Math.round(y1+(y2-y1)*i/6));await wait(13)}
  await wait(72);await send('touchEnd');await wait(80);
  let after=await p.evaluate(()=>scrollY);log('swipe',{before,after,down});
 };
 const reveal=async l=>{
  if(!mobile)return;
  const {height}=p.viewportSize();
  for(let i=0;i<12;i++){
   let b=await bounds(l),cy=b.y+b.height/2;
   let ok=await l.evaluate(el=>{let r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return el===hit||el.contains(hit)||hit?.control===el});
   if(ok&&cy>=0&&cy<height)return;
   if(i===4&&a==='V07'){log('touch-detour',{cy});await p.touchscreen.tap(4,Math.round(height*.38));await wait(300)}
   if(i===6&&a==='V07'){log('assisted-scroll',{cy});await l.scrollIntoViewIfNeeded();await wait(200);continue}
   await swipe(cy>height*.5,i,a==='V36'||(cy>0&&cy<height));
  }
 };
 const step=async(l,label,key='Enter')=>{
  await l.first().waitFor({state:'visible'});l=l.first();
  if(mobile){
   await reveal(l);let b=await bounds(l),x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);
   if(x<0||x>=p.viewportSize().width||y<0||y>=p.viewportSize().height)throw Error('unreachable '+label+JSON.stringify(b));
   await p.touchscreen.tap(x,y);log('tap',{label,x,y,after:await focus()});
  }else{
   let tabs=0;
   while(!(await l.evaluate(e=>e===document.activeElement)) && tabs<60){
    await p.keyboard.press('Tab');tabs++;
   }
   if(!(await l.evaluate(e=>e===document.activeElement))){log('keyboard-unreached',{label,tabs});await l.focus();log('locator-focus',{label})}
   if(key)await p.keyboard.press(key);log('keyboard',{label,tabs,key,after:await focus()});
  }
  await wait(100);
 };
 const chooser=async(l,files,label)=>{
  const result=p.waitForEvent('filechooser',{timeout:9000}).catch(()=>null);
  await step(l,label);
  const c=await result;
  if(!c)throw Error('No file chooser '+label);
  await c.setFiles(files);log('upload',{label,files:files.map(s=>path.basename(s))});await wait(230);
 };
 const importCSV=async(files=inputs)=>{
  if(a==='V18'||a==='V36'){
   await step(btn(a==='V18'?'匯入 CSV':'開啟／匯入'),'開啟 CSV');
   let picker=a==='V18'?(mobile?p.getByText(/選擇CSV 檔案/):btn('匯入 CSV',dialog)):btn('選擇檔案');
   await chooser(picker,files,'選擇 CSV');
   await step(btn(a==='V18'?'匯入資料':/^(確認)?匯入$/,dialog),'確認匯入');
  }else{
   for(let f of files){
    let unk=path.basename(f).includes('unknown')||f===inputs[1];
    let l=a==='V07'?btn(unk?'匯入未知樣本 CSV':'匯入標準品 CSV'):btn('匯入 CSV',role('region',unk?'未知樣本':'標準品'));
    await chooser(l,[f],unk?'匯入未知樣本':'匯入標準品');
   }
  }
  await wait(240);
 };
 const box=id=>role('checkbox',new RegExp('\\b'+id+'\\b'));
 const editbox=id=>a==='V36'?role('textbox',/量測響應/):role('textbox',new RegExp('標準品 '+id+'\\b'));
 const jump=async name=>{if(a==='V18'&&mobile){await step(role('link',name),'前往'+name);await wait(450)}};
 const toggle=async(why,preferGraph=false)=>{
  let l=box('s5');
  if(preferGraph&&['V18','V36'].includes(a)&&await btn('排除此點').isVisible()){
   let disp=await p.locator('body').innerText();
   if(/s5\s*重測/.test(disp))l=btn('排除此點');
  }
  let was=await box('s5').isChecked();
  await step(l,why,l===undefined?'Enter':await l.getAttribute('type')==='checkbox'?'Space':'Enter');
  await wait(200);let now=await box('s5').isChecked();log('s5',{was,now});
  if(now===was)throw Error('s5 did not toggle');
 };
 const edit=async(id,value,tag)=>{
  let field=editbox(id),target=a==='V36'?btn(new RegExp('編輯 '+id+' 響應')):field;
  await step(target,'編輯 '+id,a==='V36'?'Enter':null);
  const enter=await focus();log('first-focus',{tag,id,enter});
  await p.keyboard.type(value,{delay:38});await wait(100);
  let got=await focus();log('first-type',{tag,id,wanted:value,got});
  await snap(tag+'-typed',100);
  if(!got.value||Number(got.value)!==Number(value)||got.value!==value){
   await field.waitFor({state:'visible'});
   if(!await field.evaluate(e=>e===document.activeElement)){await step(field,'重試 '+id,null)}
   if(mobile){
    for(let n=0;n<10;n++)await p.keyboard.press('Backspace');
    for(let n=0;n<10;n++)await p.keyboard.press('Delete');
   }else await p.keyboard.press('Control+a');
   await p.keyboard.type(value,{delay:35});log('retry',{tag,id,got:await focus()});
  }
  if(a==='V36'&&mobile)await step(btn('套用'),'套用');
  else await p.keyboard.press('Enter');
  await wait(260);log('committed',{tag,id,after:await focus()});
 };
 return Object.assign(w,{wait,role,btn,dialog,focus,swipe,reveal,step,chooser,importCSV,box,editbox,toggle,edit,jump});
}
module.exports={controls};
