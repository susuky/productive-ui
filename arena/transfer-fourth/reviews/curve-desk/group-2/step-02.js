globalThis.rb=(s,name,role='button')=>s.page.getByRole(role,{name,exact:typeof name==='string'})
globalThis.focusInfo=async s=>s.page.locator(':focus').ariaSnapshot({timeout:250}).catch(()=>'no focus')
globalThis.swipe=async(s,delta)=>{
 const {page,size:[w,h]}=s
 const session=await s.ctx.newCDPSession(page)
 const d=Math.max(-h*.55,Math.min(h*.55,delta)),x=Math.floor(w*.42),y=Math.floor(h*.54+d/2)
 const emit=(type,py)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:py===null?[]:[{x,y:Math.round(py)}]})
 await emit('touchStart',y)
 for(let i=1;i<=8;i++){await emit('touchMove',y-d*i/8);await pause(15)}
 await pause(90);await emit('touchEnd',null);await session.detach();await pause(140)
 log({name:s.name,action:'swipe',d})
}
globalThis.action=async(s,l,key='Enter')=>{
 const {name,page,phone}=s,desc=(await l.ariaSnapshot({timeout:1500})).slice(0,110)
 if(phone){
   let b=await l.boundingBox()
   const h=s.size[1]
   for(let i=0;i<12;i++){
    let cy=b.y+b.height/2
    if(cy<0 || cy>h-10 || !(await l.evaluate(el=>{const r=el.getBoundingClientRect(),n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return el.contains(n)}))){
     await swipe(s,cy<h*.5?Math.min(-115,cy-148):Math.max(115,cy-h+75));b=await l.boundingBox()
    }else break
   }
   const x=b.x+b.width/2,y=b.y+b.height/2
   if(y>h||y<0)throw Error('無法觸及 '+desc)
   await page.touchscreen.tap(x,y);await pause(90)
   log({name,action:'tap',desc,x,y,focused:await focusInfo(s)})
 }else{
   let n=0
   while(!await l.and(page.locator(':focus')).count()&&n<60){
    await page.keyboard.press('Tab');n++
   }
   if(n===60)throw Error('Tab 未到達 '+desc)
   if(key)await page.keyboard.press(key)
   await pause(85)
   log({name,action:key||'focus',desc,tabs:n,focused:await focusInfo(s)})
 }
}
globalThis.btn=(s,n)=>action(s,rb(s,n))
globalThis.choose=async(s,l,file)=>{
 const fc=s.page.waitForEvent('filechooser',{timeout:4500}).catch(()=>null)
 await action(s,l)
 const chooser=await fc
 if(!chooser){await snap(s,'chooser-'+step);return false}
 await chooser.setFiles(file);log({name:s.name,action:'choose',file:path.relative(__dirname,file)})
 await settle(s)
 return true
}
globalThis.impL=(s,kind)=>rb(s,s.alias==='V17'?'匯入 CSV':new RegExp('匯入.*'+(kind==='standards'?'標準品':'未知樣本')))
globalThis.csvPath=kind=>path.join(originals,kind+'.csv')
globalThis.doImp=async(s,kind)=>{
 if(s.phone&&s.alias==='V17')await btn(s,'檔案')
 await choose(s,impL(s,kind),csvPath(kind));await snap(s,kind+'-import')
}
await each(s=>!s.phone,async s=>doImp(s,'standards'))
await each(s=>s.phone&&s.alias==='V17'&&s.size[1]===480,async s=>{await btn(s,'檔案');await snap(s,'file-menu')})
