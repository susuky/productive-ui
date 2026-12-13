const {snap,aria,settle}=require('./base.cjs')
const {btn,record,use,visibleFocus}=require('./actions.cjs')
const edited={name:'A-12 接線',x:'365.625',y:'435.375',note:'已固定, 留 2 條\n線槽 🌿',done:true}
const lamp={name:'備用燈',x:'180.5',y:'150.25',note:'晚場使用',done:false}
const received={note:'已複查，留 1 條\n線槽 🌿',done:false}
const field=(x,k)=>x.p.getByRole(['x','y'].includes(k)?'spinbutton':k==='done'?'checkbox':'textbox',{name:{name:/名稱/,x:/^X/,y:/^Y/,note:/備註/,done:x.a==='V16'?/04 A-12/:/^已完成$/}[k]}).first()
const gesture=async (p,x1,y1,x2,y2)=>{
 const c=await p.context().newCDPSession(p)
 const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]})
 await touch('touchStart',x1,y1)
 for(let j=1;j<=10;j++){await touch('touchMove',x1+(x2-x1)*j/10,y1+(y2-y1)*j/10);await p.waitForTimeout(18)}
 await p.waitForTimeout(100);await touch('touchEnd');await c.detach();await p.waitForTimeout(230)
}
const nav=async(x,l,k)=>{
 const {p,i}=x
 const box=await l.boundingBox()
 if(i){
  record(x,{field:k,action:'touch',box})
  const h=p.viewportSize().height
  if(['V32','V15'].includes(x.a)&&box.y+box.height*.5>h-53){
   const dist=Math.max(60,Math.min(180,box.y+box.height*.5-(h-114)))
   await gesture(p,50,h-78,50,h-78-dist)
   record(x,{field:k,action:'swipe to expose',dist,now:await l.boundingBox()})
  }
  try{await l.tap({timeout:1300})}catch(e){record(x,{field:k,tapError:e.message});await snap(p,x.d+'/tap-failure-'+k,40);if(k==='done')await p.getByText(/^(已完成|待巡)$/).last().tap();else throw e}
 }else{
  let n=0
  while(n<40&&!await l.and(p.locator(':focus')).count()){await p.keyboard.press('Tab');n++}
  record(x,{field:k,action:'tab',n,box})
  if(n===40){record(x,{field:k,retry:'pointer'});await l.click()}
  else if(k==='done')await p.keyboard.press('Space')
 }
}
const input=async(x,k,v)=>{
 const {p}=x,l=field(x,k)
 await nav(x,l,k)
 await p.waitForTimeout(90)
 const focused=await l.and(p.locator(':focus')).count(),focus=await visibleFocus(p),before=await l.inputValue()
 await p.keyboard.press('Control+a')
 if(k==='x'||k==='y')await p.keyboard.type(v,{delay:28})
 else {
  let lines=v.split('\n')
  for(let n=0;n<lines.length;n++){if(n)await p.keyboard.press('Enter');await p.keyboard.insertText(lines[n])}
 }
 await p.waitForTimeout(75)
 const actual=await l.inputValue()
 record(x,{field:k,firstEntry:{targetFocused:!!focused,focus,before,actual,expected:v,box:await l.boundingBox()}})
 if(actual!==v){
  await snap(p,x.d+'/entry-failure-'+k,30)
  await l.fill(v);record(x,{field:k,retry:'locator fill',actual:await l.inputValue()})
 }
}
const edit=async (x,data,tag)=>{
 const {a,p,d}=x,keys=a==='V23'?['name','note','x','y']:['name','x','y','note']
 for(const k of keys)if(k in data)await input(x,k,data[k])
 if(data===received)await snap(p,d+'/typed-note',90)
 if(data.done!==undefined && data!==lamp){
  const l=field(x,'done'),before=await l.isChecked()
  if(before!==data.done)await nav(x,l,'done')
  await p.waitForTimeout(100)
  record(x,{field:'done',before,after:await l.isChecked(),expected:data.done})
 }
 await snap(p,d+'/'+tag+'-draft',60)
 await use(x,btn(x,/^(儲存|新增|儲存巡點)$/),'save-'+tag)
 await snap(p,d+'/'+tag,1100)
}
module.exports={edited,lamp,received,field,gesture,edit,input}
