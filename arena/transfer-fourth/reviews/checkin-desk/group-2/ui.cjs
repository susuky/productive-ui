const {wait,out,fs,path,settle,input}=require('./base.cjs')
const note1='已到場，2 人\n請備字幕',note2='已到場，3 人\n已備字幕'
const bind=(obj,dir)=>{
 const {ctx,p,width:w,height:h,a,mobile,journal}=obj
 const role=(r,name)=>p.getByRole(r,name?{name}:{})
 const btn=name=>role('button',name),search=role("searchbox"),notes=role("textbox",/^備註/),box=role(a==='V33'?'switch':'checkbox',/^已報到/),save=btn(/^儲存/),undo=btn(/^復原/),files=btn(/^(活動檔|交班|檔案)/)
 fs.mkdirSync(dir,{recursive:true})
 const event=(type,details={})=>{journal.push({at:new Date().toISOString(),type,...details});out(dir+'/steps.json',journal)}
 const snap=async (stem,ms=240)=>{
  await settle(p,ms)
  await p.screenshot({path:dir+'/'+stem+'.png'})
  out(dir+'/'+stem+'.txt',await p.locator('body').ariaSnapshot())
  event('view',{stem,position:await p.evaluate(()=>[scrollX,scrollY])})
 }
 const visible=async loc=>await loc.evaluate(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return {x,y,w:r.width,h:r.height,hit:!!t&&(e===t||e.contains(t)||t.contains(e)||Array.from(e.labels||[]).some(l=>l.contains(t))),top:r.top,bottom:r.bottom}})
 const focus=async loc=>loc.evaluate(e=>e===document.activeElement)
 const tab=async (loc,name)=>{
  let tabs=0
  while(!(await focus(loc))&&tabs<52){await p.keyboard.press('Tab');tabs++}
  event('keyboard move',{name,tabs,focused:await focus(loc)})
  if(!(await focus(loc)))throw Error('Tab did not focus '+name)
 }
 const swipe=async (startY,dy,x=Math.round(.34*w))=>{
  const client=await ctx.newCDPSession(p)
  const touch=async(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  await touch('touchStart',startY)
  for(let n=1;n<=10;n++){await touch('touchMove',startY+dy*n/10);await wait(20)}
  await wait(140);await touch('touchEnd'); await wait(340);await client.detach();event('swipe',{x,startY,dy})
 }
 const tap=async (loc,name)=>{
  const b=await visible(loc)
  event('tap',{name,...b})
  if(!b.hit||b.x<=0||b.x>=w||b.y<=0||b.y>=h)throw Error('Not in reach '+name+' '+JSON.stringify(b))
  await p.touchscreen.tap(b.x,b.y)
 }
 const act=async(loc,name,key='Enter')=>{
  if(mobile)await tap(loc,name)
  else{await tab(loc,name);await p.keyboard.press(key);event('key',{name,key})}
  await wait(120)
 }
 const imp=async (f=input,stem='received-first')=>{
  const c=p.waitForEvent('filechooser').catch(()=>null)
  await act(btn(/匯入/),'匯入')
  const picker=await c;if(!picker)throw Error('file dialog absent')
  await picker.setFiles(f)
  event('import',{file:path.relative(process.cwd(),f)})
  await snap(stem,470)
 }
 const openGuest=async code=>{
  const target=btn(new RegExp('^開啟 .*'+code))
  const resume=btn(new RegExp('接續編輯 .*'+code))
  if(mobile&&await resume.count()){await act(resume,'接續 '+code)}
  else{
   if(mobile&&!(await visible(target)).hit)await swipe(h-95,-Math.min(185,Math.round(.36*h)))
   await act(target,'開啟 '+code)
  }
  await wait(240)
 }
 const enter=async(loc,value,label)=>{
  if(mobile)await tap(loc,label)
  else await tab(loc,label)
  await wait(100)
  let focused=await focus(loc),before=await loc.inputValue()
  if(focused&&before)await p.keyboard.press('Control+a')
  if(value){
   if(/^[\x20-\x7E]+$/.test(value))await p.keyboard.type(value,{delay:45})
   else{for(const [n,line] of value.split('\n').entries()){if(n)await p.keyboard.press('Enter');await p.keyboard.insertText(line)}}
  }else await p.keyboard.press('Backspace')
  await wait(170)
  const received=await loc.inputValue()
  event('first entry',{label,mode:mobile?'touch+text':'keyboard',before,focused,received,expected:value,focusAfter:await focus(loc)})
  if(value!==received)throw Error('First entry differs '+label+' '+received)
 }
 const err=async(e)=>{event('error',{detail:String(e),trace:e.stack});console.log(dir,String(e));await snap('failed-'+journal.length)}
 return {...obj,dir,w,h,role,btn,search,notes,box,save,undo,files,event,snap,visible,focus,tab,swipe,tap,act,imp,openGuest,enter,err}
}
module.exports={bind,note1,note2}
