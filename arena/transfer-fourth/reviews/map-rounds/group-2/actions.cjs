const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const btn=(p,n)=>R(p,'button',n)
async function go(p,loc){ if(typeof loc==='string'||loc instanceof RegExp)loc=btn(p,loc)
 if(p.h)await loc.tap()
 else {await loc.focus(); await p.keyboard.press('Enter')}
 await sleep(200)
}
async function load(p,file=sample){
 if(await btn(p,'交接').count())await go(p,'交接')
 const fc=p.waitForEvent('filechooser',{timeout:1400}).catch(()=>null)
 await go(p,/^匯入/)
 const dc=await fc
 if(!dc){say('No filechooser');return}
 await dc.setFiles(file);await sleep(500)
 if(await btn(p,"確認匯入").count())await go(p,"確認匯入")
}
module.exports={btn,go,load}
const input=(p,name)=>p.getByRole('textbox',{name:new RegExp('^'+name)}).or(p.getByRole('spinbutton',{name:new RegExp('^'+name)}))
const record=(p,evt)=>{let row={t:new Date().toISOString(),page:p.label,...evt}; if(p.log)fs.appendFileSync(p.log,JSON.stringify(row)+'\n');else say(row)}
async function swipe(p,x,y,delta){
 const s=await p.context().newCDPSession(p)
 async function touch(type,u){await s.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+u}]})}
 await touch('touchStart',0)
 for(let i=1;i<=12;i++){await touch('touchMove',Math.round(i*delta/12));await sleep(20)}
 await sleep(130);await touch('touchEnd');await s.detach();await sleep(290)
 record(p,{action:'swipe',x,y,delta})
}
async function geom(l){
 return await l.evaluate(el=>{let r=el.getBoundingClientRect(),x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2),h=document.elementFromPoint(x,y)
 return {x,y,w:r.width,h:r.height,hit:el.contains(h),focus:el===document.activeElement}})
}
async function reach(p,l){
 let pos=await geom(l),ht=p.viewportSize().height
 if(!p.h)return pos
 for(let i=0;i<4&&!pos.hit&&pos.w>3&&pos.h>3;i++){
   let d=Math.min(132,Math.round(ht*.22)),dir=pos.y<ht*.5?1:-1
   let y=dir==-1?ht-77:ht-77-d
   await swipe(p,Math.min(pos.x,p.viewportSize().width-30),y,d*dir)
   let q=await geom(l);if(q.y===pos.y)break;pos=q
 }
 return pos
}
async function focusField(p,l,name){
 let before=await geom(l),pos=await reach(p,l),attempt=0
 if(p.h) {
   if(pos.x>=0&&pos.x<p.viewportSize().width&&pos.y>=0&&pos.y<p.viewportSize().height){await p.touchscreen.tap(pos.x,pos.y);await sleep(95);attempt=1}
 }else{
   for(;attempt<34&&!(await geom(l)).focus;attempt++)await p.keyboard.press('Tab')
 }
 let after=await geom(l)
 record(p,{action:p.h?'touch-field':'tab-field',name,before,pos,attempt,after})
 if(!after.focus){record(p,{action:'locator-retry',name});if(p.h)await l.tap();else await l.focus();await sleep(90)}
}
async function type(p,name,value){
 let l=input(p,name)
 await focusField(p,l,name)
 const start=await l.inputValue()
 await p.keyboard.press('Control+a')
 let text=String(value),lines=text.split('\n')
 for(let i=0;i<lines.length;i++){
  if(i)await p.keyboard.press('Enter')
  if(/^[.0-9-]+$/.test(lines[i]))await p.keyboard.type(lines[i],{delay:19})
  else await p.keyboard.insertText(lines[i])
 }
 await sleep(95)
 let actual=await l.inputValue()
 record(p,{action:'first-entry',name,start,text,actual,focus:(await geom(l)).focus})
 if(text!==actual){await l.fill(text);record(p,{action:'locator-fill-retry',name,actual:await l.inputValue()})}
}
async function toggle(p,desired){
 let l=p.getByRole('checkbox',{name:/^(已完成|標記完成)$/})
 if(await l.isChecked()===desired)return
 if(p.h){
   let q=await reach(p,l)
   if(q.hit)await p.touchscreen.tap(q.x,q.y)
   else {let tl=T(p,/^(已完成|標記完成)$/).last();if(await tl.count())await tl.tap();else await l.tap()}
   record(p,{action:'first-checkbox-touch',q,actual:await l.isChecked()})
 }else{
  await focusField(p,l,'完成')
  await p.keyboard.press('Space');record(p,{action:'first-checkbox-space',actual:await l.isChecked()})
 }
 if(await l.isChecked()!==desired){record(p,{action:'retry-checkbox'});await l.setChecked(desired)}
}
async function edit(p,a){
 if(a==='V01'){
   let l=btn(p,'編輯')
   if(p.h&&!(await geom(l)).hit&&await btn(p,'展開清單').count()){await go(p,'展開清單');record(p,{action:'展開清單'})}
   if(p.h)await reach(p,l)
   await go(p,l)
 }
 if(await input(p,'備註').count()===0)await go(p,/共用展示架|已固定|已複查/)
 await sleep(270)
}
async function save(p){
 let save=btn(p,/^(儲存|儲存變更|新增|確認新增|新增巡點)$/)
 if(await btn(p,/^儲存/).count())save=btn(p,/^儲存/)
 await go(p,save.last()); await sleep(360)
}
async function short(p,a){
 await edit(p,a)
 for(const [n,v] of [['名稱','A-12 接線'],['X','365.625'],['Y','435.375'],['備註','已固定, 留 2 條\n線槽 🌿']])await type(p,n,v)
 await toggle(p,true);await save(p)
}
Object.assign(module.exports,{input,record,swipe,geom,reach,focusField,type,toggle,edit,save,short})
