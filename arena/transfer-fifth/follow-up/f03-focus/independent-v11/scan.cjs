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
let w=size[0];await open('data/Quill.svg','brick')
console.log(w,await snapshot(p),await p.evaluate(()=>document.getElementById('svgcontent').outerHTML))
await inspect(p,w+'-start')
await shape('brick')
await inspect(p,w+'-rect')
await shape('ink')
await inspect(p,w+'-text')
await act('#main_button'); await inspect(p,w+'-menu')
}catch(e){console.log(e)}finally{console.log(errors);await b.close()}
}
Promise.all([screens[0],screens[2]].map(go))
