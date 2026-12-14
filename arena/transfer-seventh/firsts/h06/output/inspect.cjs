require('./browser.cjs')(async({open,log,width})=>{
 const {p,hit,shot}=await open()
 const f=p.waitForEvent('filechooser')
 await hit('#main_menu_0_0');await hit('#main_menu_1_2');await hit('#main_menu_2_0')
 await (await f).setFiles('input/fixtures/harbor-draft.json')
 await p.waitForTimeout(250)
 log(await p.evaluate(()=>[...document.querySelectorAll('body > *')].map(x=>[x.id,x.className,x.innerText?.length<60?x.innerText:null])))
 await hit('#pin-before')
 await hit('#open-proof')
 await p.waitForTimeout(200)
 log(await p.evaluate(()=>['#proof-frame','#proof-slider','.proof-grip','#proof-image'].map(sel=>{
  const el=document.querySelector(sel),css=getComputedStyle(el)
  const rect=el.getBoundingClientRect()
  const content=document.elementsFromPoint(rect.x+rect.width/2,rect.y+rect.height/2).map(e=>e.id||e.className).slice(0,8)
  return [sel,[rect.x,rect.y,rect.width,rect.height],css.display,css.position,css.zIndex,css.opacity,css.visibility,css.transform,content,el.id==='proof-slider'?el.outerHTML:null]
 })))
 log(await p.evaluate(()=>[...document.styleSheets].map(sh=>sh.href||'internal')))
 await shot('inspect')
}, [[320,480]])
