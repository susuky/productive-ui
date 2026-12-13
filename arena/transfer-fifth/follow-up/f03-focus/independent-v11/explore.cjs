const {launch,screens,editor,selection,snapshot}=require('../replay-support/editor.cjs')
const fs=require('fs')
async function inspect(p,label) {
let out=await p.evaluate(()=>{
let x=[]
function go(root){
for(let el of root.querySelectorAll('*')){
let r=el.getBoundingClientRect(); if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue
if(el.id||/input|button|textarea|^se-/.test(el.localName)||el.hasAttribute('title')){
let t=(el.getAttribute("title")||el.getAttribute("aria-label")||el.textContent||'').trim().replace(/\s+/g,' ').slice(0,42)
x.push((el.id?'#'+el.id:'')+' '+el.localName+' '+(el.className||'').toString().slice(0,40)+' '+t+' '+[r.x,r.y,r.width,r.height].map(Math.round).join(','))
}
if(el.shadowRoot)go(el.shadowRoot)
}}
go(document)
return x})
fs.writeFileSync('checks/'+label+'.txt',out.join('\n'))
}
async function go(size) {
let b=await launch(),errors=[]
try{
let e=await editor(b,'../reviewed-v11/site',size,errors)
let {page:p,act,open,shape,settle}=e
let w=size[0];await open('data/Quill.svg','brick'); p.setDefaultTimeout(1600)
const state=async(label)=>console.log(label,w,await p.evaluate(()=>[document.activeElement.id,document.getElementById('text').selectionStart,document.getElementById('text').selectionEnd,document.getElementById('ink').textContent,window.svgEditor.svgCanvas.getMode(),document.title]),await selection(p))
const xy=await p.locator('#ink').boundingBox()
const rap=async(x,y)=>w<700?await p.touchscreen.tap(x,y):await p.mouse.click(x,y)
for(let mode of ['double','text-tool']){
if(mode==='double'){if(w>600)await p.locator('#ink').dblclick();else {await rap(xy.x+8,xy.y+10); await rap(xy.x+8,xy.y+10)} }
else {await act('#tool_text');await rap(xy.x+7,xy.y+9)}
await state(mode);await p.keyboard.press('End');await p.keyboard.type('xyz');await state(mode+'xyz'); await p.keyboard.press('Escape');await settle()
}
await act('#palette-toggle');await act('#palette-new');await settle();console.log(w,'dialog',await p.locator('#palette-dialog').innerHTML());await act('#palette-cancel');await act('#palette-toggle')
await act('#sidepanel_handle');await settle();await inspect(p,w+'-layers')
await act('#main_button');await act('#tool_clear');await settle();await inspect(p,w+'-new')
}catch(e){console.log(e)}finally{console.log(errors);await b.close()}
}
Promise.all([screens[0],screens[2]].map(go))
