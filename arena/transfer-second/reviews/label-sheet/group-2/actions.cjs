const {main,aliases,aria,shot,fs,write,file,settings,ready}=require('./common.cjs')
const role=(p,r,name)=>p.getByRole(r,{name,exact:typeof name==='string'}),btn=(p,n)=>role(p,'button',n),field=(p,n)=>role(p,/^(Text|Printed date)$/.test(n)?'textbox':'spinbutton',new RegExp('^'+n+'( mm)?$'))
const mobile=p=>p.viewportSize().width<600
async function navigate(p,el,back=false){
 for(let i=0;i<85;i++){
  if(await el.evaluate(e=>e===document.activeElement))return
  await p.keyboard.press(back?'Shift+Tab':'Tab')
 }
 throw Error('Could not tab to '+el)
}
async function act(p,el,back=false){
 if(mobile(p))await el.tap()
 else {await navigate(p,el,back);await p.keyboard.press('Enter')}
 await p.waitForTimeout(100)
}
async function choose(p,a,re,name){
 if(mobile(p)&&['Q13','Q15'].includes(a)){
  await act(p,btn(p,a==='Q13'?/^Choose sticker/:'Stickers'))
  if(name){await shot(p,a,name+'-picker');fs.writeFileSync(file(a,name+'-picker.txt'),await aria(p))}
 }
 const choice=btn(p,re).filter({visible:true}).first()
 await act(p,choice)
}
async function set(p,n,v,back=false){
 const e=field(p,n)
 if(mobile(p)){await e.tap();await e.selectText();await p.keyboard.insertText(String(v));await p.keyboard.press('Enter')}
 else {await navigate(p,e,back);await p.keyboard.press('Control+a');await p.keyboard.insertText(String(v));await p.keyboard.press('Tab')}
 await p.waitForTimeout(60)
}
async function edit(p,a,n){
 await choose(p,a,/Studio pass.*2027-03-21/,n)
 if(n)await shot(p,a,n+'-selected')
 if(await field(p,'Printed date').inputValue()!=='2027-03-21')throw Error('selection did not change')
 await set(p,'X',111)
 await set(p,'Y',16)
 await set(p,'Text','Studio pass · team B',true)
 if(mobile(p)&&await field(p,'Text').evaluate(e=>document.activeElement===e))await field(p,'Printed date').tap()
}
async function report(p){
 const o={}
 for(let n of ['Text','Printed date','X','Y','Width','Height','Rotation in degrees']){
  let f=field(p,n)
  o[n]={value:await f.inputValue(),box:await f.boundingBox(),focus:await f.evaluate(e=>document.activeElement===e)}
 }
 o.paper=await role(p,'group','A4 sticker sheet').boundingBox()
 o.innerText=await p.locator('body').innerText()
 return o
}
module.exports={role,btn,field,mobile,navigate,act,choose,set,edit,report}
