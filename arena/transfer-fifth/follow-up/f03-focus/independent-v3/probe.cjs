const {launch,editor}=require('../../../private/svg/editor.cjs')
const fs=require('fs')
;(async()=>{const b=await launch();try{
for (const size of [[320,480],[1440,900],[390,640]]) {
let {page:p,act,open,settle}=await editor(b,'../app/dist/editor',size)
let w=size[0]
await open('../native-text.svg','caption')
const print=async (stage)=> {
const snap=await p.evaluate(()=>{
  const pos=(el)=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height].map(v=>+v.toFixed(1))}
  const sel=Array.from(document.querySelectorAll('input,textarea, [id*="text"], [id*="palette"], [id*="undo"], [id*="redo"], [id*="select"], #workarea, #svgcontent, #back, #caption, #svgroot, #svgcanvas, #main_button')).map(el=>[el.tagName,el.id,el.className?.baseVal??el.className,pos(el), el.tabIndex, el.hidden, el.value??el.getAttribute('title')]).filter(a=>a[1]||a[3].every(c=>c>0))
  return {sel,focus:document.activeElement.outerHTML.slice(0,120),doc:document.querySelector('#svgcontent').outerHTML.slice(0,1000)}
})
fs.writeFileSync('probe/'+w+'-'+stage+'.json',JSON.stringify(snap,null,2));await p.screenshot({path:'probe/'+w+'-'+stage+'.png'})
if(w===320)console.log(stage,snap.sel.filter(a=>a[3][3]||a[0]=='INPUT').map(a=>a.slice(0,4)),snap.focus,snap.doc)
}
await print('opened')
await act('#tool_text')
const rect=await p.locator('#back').boundingBox()
let x=rect.x+rect.width*.18,y=rect.y+rect.height*.78
const click=async()=>w<600?p.touchscreen.tap(x,y):p.mouse.click(x,y)
console.log(w,x,y)
await click()
await p.waitForTimeout(80)
await p.keyboard.type('Lime',{delay:130})
await print('after')
await p.context().close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
