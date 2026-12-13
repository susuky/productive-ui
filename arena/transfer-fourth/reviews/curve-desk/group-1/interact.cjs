const {inputs,save,fs}=require('./base.cjs')
function controls(x){
const {p,phone,dir,wait,record,alias,sz,snap}=x
const R=(role,name,root=p)=>root.getByRole(role,{name,exact:typeof name==="string"})
const B=(name,root=p)=>R('button',name,root),D=p.getByRole('dialog')
const active=()=>p.evaluate(()=>{const a=document.activeElement;return {target:a.tagName,role:a.role||a.type,name:a.ariaLabel||a.innerText?.slice(0,45),value:a.value,selection:[a.selectionStart,a.selectionEnd],view:[scrollX,scrollY]}})
async function swipe(delta){
let sess=await x.ctx.newCDPSession(p),h=sz[1],xp=sz[0]-13
let y=delta>0?h-58:116,n=8
const send=(type,y)=>sess.send('Input.dispatchTouchEvent',{type,touchPoints:type==="touchEnd"?[]:[{x:xp,y}]})
await send('touchStart',y)
for(let i=1;i<=n;i++){await send('touchMove',y-i*delta/n);await p.waitForTimeout(12)}
await p.waitForTimeout(85);await send('touchEnd');await sess.detach();await wait(180)
record('swipe',{delta,position:(await active()).view})
}
async function reveal(l){
let box=await l.boundingBox(),h=sz[1],seen=0
if(!phone)return box
while(box&&seen++<9){
let middle=box.y+box.height/2,dist=h-180
if(middle>=0 && middle<h && await l.evaluate(el=>{let b=el.getBoundingClientRect(),a=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return !!a&&(el.contains(a)||a.contains(el)||a.control===el||a.closest("label")?.control===el)}))return box
let delta=middle>h*.55?Math.min(dist,Math.max(145,middle-h+116)):Math.max(-dist,Math.min(-145,middle-145))
await swipe(Math.trunc(delta));let next=await l.boundingBox();if(!next||Math.abs(next.y-box.y)<3){record('reveal-stopped',{box,next});box=next;break};box=next
}return box}
async function trigger(l,txt,key='Enter'){
let box=await reveal(l);record('action',{txt,mode:phone?'tap':key,box})
if(phone){if(!box||box.y<0||box.y+box.height/2>sz[1]){record('locator-tap',txt);await l.tap()}else await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)}
else await l.press(key)
await wait(100)
}
async function files(l,paths){let chooser=p.waitForEvent('filechooser',{timeout:4000}).catch(()=>null);await trigger(l,'choose '+paths);let fc=await chooser;if(!fc)throw Error('no chooser: '+paths);await fc.setFiles(paths);await wait(250)}
async function loadCSV(indices=[0,1],paths=inputs){
if(alias==="V02"||alias==="V24"){
await trigger(B(/^匯入( CSV)?$/).first(),'import')
if(alias==="V02"){for(const i of indices)await files(B(["標準品 CSV","未知樣本 CSV"][i],D),paths[i])}
else await files(B(/標準品或未知樣本/,D),indices.map(i=>paths[i]))
await trigger(B(/^(匯入資料|匯入)$/,D),'confirm')
}else{for(const i of indices){await files(B(["匯入標準品 CSV","匯入未知樣本 CSV"][i]).first(),paths[i]);if(await D.isVisible())await snap("csv-confirm-"+i)}}
await wait(250)
if(await D.isVisible())throw Error('still on dialog '+await D.innerText())
}
const field=id=>alias==="V02"?B(new RegExp("修改標準品 "+id)):R("textbox",new RegExp(id+"\\b")).first()
async function toggle(){
let l=R("checkbox",/s5/),prev=await l.isChecked()
await trigger(l,"s5 "+(prev?"exclude":"include"),"Space");await wait(230)
if(prev===await l.isChecked()){record('missed first s5',{prev,active:await active()});await snap('first-toggle-missed');if(phone)await l.tap();else await l.press("Space");await wait(280)}
if(prev===await l.isChecked())throw Error("cannot toggle s5")
}
async function edit(id,value,tag){
const l=field(id)
if(!phone&&alias!=="V02"){let n=0;while(!(await l.evaluate(el=>el===document.activeElement))&&n<65){await p.keyboard.press("Tab");n++}record('keyboard-navigation',{tabs:n,active:await active()})}
else await trigger(l,"edit "+id)
await wait(100)
let focus=await active();record(tag+"-initial-focus",focus)
async function type(){await p.keyboard.press("Control+a");await p.keyboard.type(value,{delay:42});await wait(90);return active()}
let actual=await type();record(tag+"-first-typed",{requested:value,actual})
if(actual.value!==value){await snap(tag+"-first-miss");let retry=R('textbox',new RegExp(id)).first();if(!(await retry.count())){await (phone?l.tap():l.press("Enter"));await wait(180);retry=p.getByRole("textbox").first()}
if(phone)await retry.tap();else await retry.focus()
actual=await type();record(tag+"-retry",{requested:value,actual});if(actual.value!==value)throw Error("typing failed")}
await p.keyboard.press("Enter");await wait(350);record(tag+"-committed",await active())
}
return {trigger,reveal,swipe,R,B,D,files,active,loadCSV,toggle,edit,field}}
module.exports=controls
