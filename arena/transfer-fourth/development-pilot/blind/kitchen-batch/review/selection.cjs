const {start,dirs,run,inputs,viewports,prepare,names}=require('./common.cjs')
run(async b=>{
 for(const a of ['P05','P01'])for(const [w,h] of viewports){
 const s=await start(b,a,w,h,'selection')
 const {page,button,state,shot,move,hit,csv,five,portable,receive,spin,pos,write,touch,note}=s
 const selection=async()=>spin.evaluate(el=>{
   const sel=window.getSelection()
   return {focus:document.activeElement===el,value:el.value,type:el.type,start:el.selectionStart,end:el.selectionEnd,selection:sel?.toString(),anchor:sel?.anchorOffset,selectionType:sel?.type}
 })
 const enter=async (name,v,direct)=>{
   const prior=await selection()
   const target=await pos(spin)
   if(touch)await page.touchscreen.tap(target.x+target.width/2,target.y+target.height/2)
   else await page.mouse.click(target.x+target.width/2,target.y+target.height/2)
   await page.waitForTimeout(140)
   const focus=await selection()
   if(!direct)await page.keyboard.press('Control+a')
   const beforeTyping=await selection()
   await page.screenshot({path:s.out+'/'+name+'-focused.png'})
   await page.keyboard.type(String(v))
   const typed=await selection()
   await page.keyboard.press('Enter')
   await page.waitForTimeout(120)
   const commit=await selection()
   const data={v,direct,prior,target,focus,beforeTyping,typed,commit}
   write(name+'.json',data);note(name,data)
   await csv(name)
   console.log(a,w,h,name,focus.focus,JSON.stringify(beforeTyping.selection),commit.value)
 }
 try{
 await receive(dirs(a)+'/work.json')
 await enter('direct',3,true)
 await enter('replace-three',3,false)
 await enter('return-one',1,false)
 if(touch){
   await move('picker',button(five?'食譜':'挑選食譜'))
   const item=page.getByRole('button',{name:/^加入.*檸檬蛋/})
   note('lime before',await pos(item))
   await shot('before-scroll')
   if(!(await pos(item)).centerHits){
     const session=await s.context.newCDPSession(page)
     const touchEvent=async(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:156,y,radiusX:2,radiusY:2}]:[]})
     await touchEvent('touchStart',330)
     for(let y=320;y>=150;y-=10){await touchEvent('touchMove',y);await page.waitForTimeout(18)}
     await touchEvent('touchEnd')
     await page.waitForTimeout(320)
     await session.detach()
     note('lime after',await pos(item))
     await shot('after-scroll')
   }
   await hit(button(five?'關閉食譜':'關閉'))
 }else{
   for(const title of [names[0],names[1]])await hit(page.getByRole('button',{name:new RegExp((five?'^':'^切換到 ')+title+' [0-9]+ 份$')}))
 }
 await enter('mode-direct',3,true)
 await enter('mode-replace',3,false)
 await enter('mode-reverse',1,false)
 }catch(e){console.log(a,w,h,e.message);s.note('script-error',e.stack);await shot('selection-error')}
 finally{await s.context.close()}
 }
})

