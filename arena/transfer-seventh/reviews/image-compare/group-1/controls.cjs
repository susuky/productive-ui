'use strict'
const fs=require('node:fs')
function controls(u,{alias,log,mobile,width,height,attach,r}) {
 const {p,loc,click,rect,inView,menu,dl,drag,wait,shot,who}=u
 const key=async(k)=>{log('keydown',{who,key:k,focus:await p.evaluate(()=>[document.activeElement.id,document.activeElement.tagName])});await p.keyboard.press(k);await wait(135)}
 const mode=async name=>{const b=loc('[data-view="'+name+'"],[data-mode="'+name+'"],[data-proof="'+name+'"]');await click(b,'View '+name,220)}
 const peek=async(label)=>{
  const state=await p.evaluate(()=>{
   const layers=Array.from(document.querySelectorAll('#layers_base .item')).map(e=>[e.querySelector('.layer_name')?.value||e.querySelector('.layer_name')?.innerText,e.classList.contains('active'),e.querySelector('.visibility')?.title])
   const tool=document.querySelector('#tools_container .active')?.id
   const cv=document.querySelector('#canvas_minipaint'),b=cv.getBoundingClientRect()
   const d=document.querySelector('dialog[open]')||document.querySelector('#review:not([hidden])')
   const sliders=[...document.querySelectorAll('[role=slider][aria-label]')].map(s=>[s.id,s.getAttribute('aria-valuenow'),s.getAttribute('aria-valuetext'),s.getBoundingClientRect().toJSON()])
   return {tool,color:document.querySelector('#color_hex')?.value,layers,canvas:[cv.width,cv.height,b.toJSON()],focus:document.activeElement.id,proof:d?.innerText,sliders}
  })
  log('observe',{who,label,...state})
  return state
 }
 const raster=async(label,selector='#canvas_minipaint')=>{
  const data=await loc(selector).evaluate(el=>el.toDataURL('image/png'))
  fs.writeFileSync(attach(label+'.png'),Buffer.from(data.split(',')[1],'base64'))
  log('read-render',{who,label,selector})
 }
 const native=async file=>{
  const png=file.endsWith('.png')
  await menu('File');await menu(png?'Export':'Save As')
  const btn='[data-id="popup_ok"]:visible'
  await loc(btn).waitFor({state:'visible'})
  await wait(300)
  const type=await loc('input[name=type]:checked').inputValue()
  const b=await rect(btn)
  log('file-dialog',{who,file,type,b,layers:await loc('input[name=layers]:checked').inputValue()})
  if(!type.startsWith(png?'PNG':'JSON'))throw Error('Unexpected format '+type)
  if(mobile&&!await inView(btn)){
   await shot('dialog-'+file)
   throw Error('Inspect native popup '+file+' '+JSON.stringify(b))
  }
  return await dl(file,()=>click(btn,'Ok '+type,220))
 }
 const layer=async(i=0)=>{
  const target=loc('#layers_base .item').nth(i).locator('.visibility')
  if(mobile&&!await inView(target))await click('#mobile_menu_button','Layers and colors',300)
  if(mobile&&!await inView(target)){
   for(const key of ['preview','colors','info','details']){
    const head='h2[data-target="toggle_'+key+'"]'
    if(await inView(target))break
    if(await loc(head).count()&&await inView(head))await click(head,'Collapse '+key,285)
   }
  }
  const title=await target.getAttribute('title')
  await click(target,title+' layer '+i,210)
  if(mobile&&await inView(target))await click('#mobile_menu_button','Close layers',280)
 }
 const history=async label=>{
  if(alias==='W12'&&mobile&&!await inView('#main_menu_0_1'))await click('#more-menus','More menus',240)
  await menu('Edit');await menu(label);await wait(200)
 }
 const undo=async()=>await history('Undo')
 const redo=async()=>await history('Redo')
 const tabTo=async(selector)=>{
  for(let i=0;i<17;i++){
   if(await loc(selector).evaluate(el=>el===document.activeElement))return
   await key('Tab')
  }
  throw Error('Tab did not reach '+selector)
 }
 return {key,mode,peek,raster,native,layer,undo,redo,tabTo}
}
module.exports={controls}