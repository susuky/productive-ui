const {fs,path,dir,entries,sizes,wait,input,save,start,open,aria,shot}=require('./base.cjs')
const {btn,tap,imp}=require('./discover.cjs'),{receive}=require('./routes.cjs')
const mobile = p=>p.viewportSize().width<500
const field = (p,name)=>p.getByRole('textbox',{name}).or(p.getByRole('spinbutton',{name})).first()
const pos=async l=>l.boundingBox({timeout:1300}).catch(()=>null)
async function visible(p,l){
 let r=await pos(l);if(!r)return null
 let x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2)
 let ok=await l.evaluate((e,[x,y])=>{let d=document.elementFromPoint(x,y);return d&&(e.contains(d)||d.closest('label')?.control===e)},[x,y])
 return {x,y,ok:!!ok}
}
async function gesture(p,x,y,dx,dy){
 const c=await p.context().newCDPSession(p)
 let touch=(type,n)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+n*dx,y:y+n*dy}]})
 await touch('touchStart',0)
 for(let i=1;i<=10;i++){await touch('touchMove',i/10);await wait(p,18)}
 await wait(p,135);await touch('touchEnd',1);await c.detach();await wait(p,330)
}
async function bring(p,l,log,label){
 let v=await visible(p,l),h=p.viewportSize().height
 if(!v)throw Error('未出現 '+label)
 if(mobile(p)&&!v.ok){
  let old=v
  for(let i=0;i<5&&!v.ok;i++){
   let dir=v.y<h*.69?1:-1
   if(label==='回到接線')dir=1
   let x=Math.round(p.viewportSize().width*.55),y=dir===-1?h-54:Math.round(h*.69)
   if(label==='回到接線')y=h-100
   let dy=dir*Math.round(Math.min(Math.max(80,Math.abs(v.y-h*.76)+16),h*.24))
   if(label==='回到接線')dy=86
   await gesture(p,x,y,0,dy)
   v=await visible(p,l)
   log.push({action:'touch-scroll',label,from:old,to:v,dy})
   if(!v||v.y===old.y)break
   old=v
  }
 }
 return v
}
async function press(p,l,log,label){
 let v=await bring(p,l,log,label)
 if(mobile(p)){
  if(v?.ok)await p.touchscreen.tap(v.x,v.y)
  else{log.push({action:'locator-assisted tap',label,v});await l.tap()}
 }else{
  await l.focus()
  await p.keyboard.press((await l.getAttribute('role'))==='checkbox'||await l.evaluate(el=>el.matches('input[type=checkbox]'))?'Space':'Enter')
 }
 log.push({action:mobile(p)?'tap':'keyboard',label,v})
 await wait(p,190)
}
async function write(p,name,value,log){
 let l=field(p,name),v=await bring(p,l,log,name)
 let before=await l.inputValue(),method='tap'
 if(mobile(p)){
  if(v?.ok)await p.touchscreen.tap(v.x,v.y)
  else{method='tap-autoscroll';await l.tap()}
 }else{
  method='Tab'
  for(let k=0;k<45;k++){
   if(await l.evaluate(el=>el===document.activeElement))break
   await p.keyboard.press('Tab')
   if(k===44){method='click';await l.click()}
  }
 }
 await wait(p,100)
 let focus=await l.evaluate(el=>el===document.activeElement)
 async function type(){
  await p.keyboard.press('Control+a')
  let vals=value.split('\n')
  for(let i=0;i<vals.length;i++){if(i)await p.keyboard.press('Enter');await p.keyboard.insertText(vals[i])}
 }
 if(focus)await type()
 await wait(p,190)
 let actual=await l.inputValue()
 log.push({action:'first-input',name,v,method,focus,before,expected:value,actual,retainedFocus:await l.evaluate(e=>e===document.activeElement)})
 if(actual!==value){await (mobile(p)?l.tap():l.click());await type();await wait(p,160);actual=await l.inputValue();log.push({action:'retry',name,actual})}
}
async function record(p,a,log,selected='04'){
 if(await field(p,/名稱/).count())return
 if(a==='V31'){
  if(!await btn(p,/^編輯$/).count())await press(p,btn(p,new RegExp('^'+selected+' .* X ')).last(),log,'select row '+selected)
  await press(p,btn(p,/^編輯$/),log,'編輯')
 }else{
  let l=btn(p,new RegExp('^'+selected+' .* X ')).last()
  if(a==='V30')l=btn(p,new RegExp('^'+selected+' .*，')).first()
  await press(p,l,log,'open row '+selected)
 }
 await wait(p,320)
}
async function change(p,a,log,{name,note,x,y,done=true,selected='04'}){
 let check=p.getByRole('checkbox',{name:a==='V09'?new RegExp('^'+selected+' '):/^(標記完成|已完成)$/}).first()
 if(name)await write(p,'名稱',name,log)
 if(a==='V09'||a==='V34'){
  if(x)await write(p,'X 座標',x,log)
  if(y)await write(p,'Y 座標',y,log)
 }
 if(note)await write(p,'備註',note,log)
 if(a==='V31'||a==='V30'){
  if(x)await write(p,'X 座標',x,log)
  if(y)await write(p,'Y 座標',y,log)
 }
 if(await check.count()){
  let was=await check.isChecked()
  if(was!==done)await press(p,check,log,'完成 ↔ 待巡')
  log.push({action:'check',was,want:done,actual:await check.isChecked().catch(()=>null)})
 }else log.push({action:'no checkbox'})
 let ok=btn(p,/^儲存(變更)?$|^確認新增$/)
 if(await ok.count())await press(p,ok.first(),log,'儲存')
 else if(a==='V30'&&!mobile(p))await p.keyboard.press('Tab')
 await wait(p,1000)
}
const editVals={name:'A-12 接線',note:'已固定, 留 2 條\n線槽 🌿',x:'365.625',y:'435.375'}
async function short(p,a,log,stem){
 await shot(p,stem+'-initial')
 await receive(p)
 await shot(p,stem+'-received-first')
 log.push({action:'received',roles:await aria(p)})
 await record(p,a,log)
 await shot(p,stem+'-editing')
 await change(p,a,log,editVals)
 await shot(p,stem+'-active')
 log.push({action:'settled',roles:await aria(p)})
}
module.exports={mobile,field,pos,visible,gesture,bring,press,write,record,change,editVals,short}
if(require.main===module)start(async b=>{
 const folder=process.argv[2]||'visual'
 for(let {alias:a} of entries){
  await Promise.all(sizes.map(async s=>{
   const tag=a+'-'+s.join('x'),stem=folder+'/'+tag, log=[]
   let p=await open(b,a,s,{onDialog:message=>log.push({action:'dialog',message})})
   try{await short(p,a,log,stem)}
   catch(e){log.push({action:'error',error:String(e),roles:await aria(p)});await shot(p,stem+'-failed');console.log(tag,e.message.slice(0,160))}
   finally{save(stem+'.json',log);await p.context().close()}
  }))
  console.log('done',a)
 }
})
