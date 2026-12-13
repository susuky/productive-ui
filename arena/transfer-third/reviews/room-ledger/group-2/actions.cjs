const {fs,settle,fixture,snap}=require('./common.cjs')
const tb=p=>p.getByRole('textbox',{name:'備註'}),btn=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const note='補杯子，剩 3 個\n窗邊 🌿'
const mobile=p=>p.viewportSize().width<500
function watch(p){
 p.log=[]
 p.on('dialog',async d=>{p.log.push(['dialog',d.message()]);await d.accept()})
}
async function tab(p,target){
 for(let i=0;i<47;i++){
  if(await target.and(p.locator(':focus')).count())return i
  await p.keyboard.press('Tab')
 }
 throw Error('Tab navigation failed '+target)
}
async function hit(p,target) {
 if(typeof target==='string'||target instanceof RegExp)target=btn(p,target)
 p.log.push([mobile(p)?'tap':'Enter',target.toString()])
 if(mobile(p))await target.tap()
 else {await tab(p,target);await p.keyboard.press('Enter')}
}
async function load(p,file=fixture){
 const ready=p.waitForEvent('filechooser',{timeout:4000}).catch(()=>null)
 await hit(p,'匯入')
 const f=await ready
 if(!f)throw Error('no chooser')
 p.log.push(['choose',file.split('/').pop()]);await f.setFiles(file);await settle(p)
}
async function edit(p,status,text){
 const checked=p.getByRole('radio',{checked:true}),desired=p.getByRole('radio',{name:status,exact:true})
 p.log.push([mobile(p)?'tap radio':'arrow radio',status])
 if(mobile(p)){
  const g=p.getByRole('group',{name:'巡檢狀態'}).or(p.getByRole('radiogroup',{name:'巡檢狀態'}))
  await g.getByText(status,{exact:true}).tap()
  await tb(p).tap();await tb(p).fill(text)
 }else{
  await tab(p,checked)
  for(let i=0;i<3&&!await desired.isChecked();i++)await p.keyboard.press('ArrowRight')
  await tab(p,tb(p));await p.keyboard.press('Control+a');await p.keyboard.insertText(text)
 }
 p.log.push(['note',text]);if(!await desired.isChecked()||await tb(p).inputValue()!==text)throw Error('editor mismatch')
 await hit(p,'儲存');await settle(p)
}
async function capture(p,file){
 await p.screenshot({path:file+'.png'})
 fs.writeFileSync(file+'.txt',await snap(p))
}
module.exports={tb,btn,note,mobile,watch,tab,hit,load,edit,capture}
