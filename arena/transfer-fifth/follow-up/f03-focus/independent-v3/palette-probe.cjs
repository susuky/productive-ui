const {launch,editor}=require('../../../private/svg/editor.cjs')
const fs=require('fs')
;(async()=>{const b=await launch();try{
for (const size of [[320,480],[1440,900]]) {
let {page:p,act,open,settle}=await editor(b,'../app/dist/editor',size)
let w=size[0]
await open('../../../private/svg/fixtures/tags.svg','tag')
const print=async (stage)=> {
const snap=await p.evaluate(()=>{
  const pos=(el)=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height].map(v=>+v.toFixed(1))}
  const sel=Array.from(document.querySelectorAll('button, [role=button], [role=option], #tool_undo, #tool_redo, [id*="palette"], input, select')).map(el=>[el.tagName,el.id,el.className?.baseVal??el.className,pos(el), el.tabIndex, el.getAttribute('aria-label')??el.getAttribute('title')??el.innerText]).filter(a=>a[3][3]&&a[3][1]>=0&&a[3][1]<innerHeight&&a[3][0]<innerWidth)
  return {sel,focus:document.activeElement.outerHTML.slice(0,120),doc:document.querySelector('#svgcontent').outerHTML.slice(0,1900)}
})
fs.writeFileSync('probe/'+w+'-'+stage+'.json',JSON.stringify(snap,null,2));await p.screenshot({path:'probe/'+w+'-'+stage+'.png'})
console.log(stage,snap.sel.map(a=>[a[1]||a[2],a[4],a[5]?.slice(0,50)]),snap.focus)
}
await act('#tag');await settle();await print('select-tag')
await act('#palette-toggle');await settle();await p.waitForTimeout(350)
await print('palette')
await p.context().close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
