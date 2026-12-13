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
await shape('ink'); await state('one')
await act('#ink'); await state('two')
await p.keyboard.press('End');await p.keyboard.type('ab');await state('ab')
await p.keyboard.press('Escape');await settle();await state('escape')
await act('#palette-toggle'); await settle(); await inspect(p,w+'-palette')
console.log(w,await p.evaluate(()=>[...document.querySelectorAll('[id*=palette]')].filter(x=>x.nodeName!=='SE-PALETTE').map(e=>e.outerHTML.slice(0,250)).slice(0,25)))
await act('#palette-toggle');await settle()
await act('#main_button');await settle();await inspect(p,w+'-open')
console.log(w,await p.evaluate(()=>[...document.querySelectorAll('se-menu-item, [id*=save],[id*=clear],[id*=new]')].map(e=>[e.localName,e.id,e.title])))
}catch(e){console.log(e)}finally{console.log(errors);await b.close()}
}
Promise.all([screens[0],screens[2]].map(go))
