const {main,start,save,aria,form,spec,path,out,fs}=require('./base.cjs')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const button=(p,re)=>p.getByRole('button',{name:re}).first()
async function tabs(p,l,log){
 for(let i=0;i<=42;i++){
   if(await l.count()&&await l.evaluate(e=>e===document.activeElement))return i
   await p.keyboard.press('Tab')
   log.push(await p.evaluate(()=>{const e=document.activeElement;return (e.getAttribute('aria-label')||e.innerText||e.tagName).trim().slice(0,64)}))
 }
 throw Error('Tab target not reached: '+l)
}
async function check(b,id,size){
const {p,c,errors}=await start(b,id,size)
const touch=size[0]<500, dir='visual/'+id+'/'+size.join('x')+'-'
const log={touch,errors,route:[]}
const snap=async state=>{
 const name=dir+state
 await wait(155)
 await p.screenshot({path:path.join(out,name+'.png'),fullPage:false,animations:'disabled'})
 const info=await p.evaluate(()=>({scrollY,innerWidth,innerHeight,pageWidth:document.documentElement.scrollWidth,pageHeight:document.documentElement.scrollHeight,focus:document.activeElement.getAttribute('aria-label')||document.activeElement.tagName}))
 info.controls=await form(p);info.accessible=await aria(p)
 save(name+'.json',info)
 log[state]={y:info.scrollY,overflow:info.pageWidth-info.innerWidth,status:info.accessible.split('\n').filter(x=>/12\.10|short|132\.10/.test(x))}
}
const use=async(l,action=true)=>{
 if(touch){await l.tap();log.route.push('tap '+l)}
 else{await tabs(p,l,log.route);if(action){await p.keyboard.press('Enter');log.route.push('Enter')}}
}
try{
 await snap('initial')
 const dialog=['D08','D10'].includes(id)
 if(dialog){await use(button(p,/Edit Deep blue/));await snap('editing')}
 const field=p.getByRole('textbox',{name:/volume/i}).or(p.getByRole('spinbutton',{name:/volume/i})).nth(dialog?0:1)
 await use(field,false)
 if(touch){await field.fill('125')}
 else{await p.keyboard.press('Control+a');await p.keyboard.type('125',{delay:55})}
 log.typedValue=await field.inputValue()
 await snap('typed')
 if(dialog){await use(button(p,/^(save|apply|update|done)/i))}
 else if(touch){
  const pt=await field.evaluate(e=>{const r=e.getBoundingClientRect();for(let y=20;y<innerHeight-1;y+=6){for(let x=16;x<innerWidth-12;x+=7){const t=document.elementFromPoint(x,y);if(t&&!t.closest('button,input,textarea,select,label,a,[tabindex],summary,[contenteditable]')&&t.closest('article,[role=group],main'))return [x,y,t.tagName]}}})
  if(pt){await p.touchscreen.tap(pt[0],pt[1]);log.route.push('blur tap '+pt)}
  else throw Error('no space to defocus')
 }else await p.keyboard.press('Tab')
 await wait(275);await snap('after')
 if(touch)await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await snap('modified')
 if(!log.modified.status.length)log.warn='No shortfall text'
}catch(e){log.failure=e.message;await snap('attempt')}
finally{save(dir+'route.json',log);await c.close()}
console.log(id,size.join('x'),log.route.length,log.typedValue,log.after?.y,log.modified?.overflow,log.modified?.status?.join(' ').trim(),log.failure?.slice(0,160)||log.warn||'')
}
main(async (b,id)=>{for(const size of spec.viewports)if(!process.env.RETRY||!fs.existsSync(path.join(out,"visual",id,size.join("x")+"-modified.png")))await check(b,id,size)})
