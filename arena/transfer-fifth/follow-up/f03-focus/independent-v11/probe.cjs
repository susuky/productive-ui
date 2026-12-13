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
const {run}=require('./lab3.cjs')
async function probe({w,log,fresh}) {
const e=await fresh(),{p,A,settle,select,press}=e
await select('brick')
console.log(w,'undo',await p.locator('#tool_undo').evaluate(el=>[el.outerHTML,el.shadowRoot?.innerHTML.slice(-420)]))
await A('#elem_id input');await press('Control+a');await e.K.type('button');await press('Tab');await settle()
await e.capture('duplicate req');await inspect(p,w+'-duplicate')
let dialogs=await p.locator('se-elix-alert-dialog').evaluateAll(els=>els.map(e=>e.textContent))
console.log(w,'dup',dialogs)
if(await p.locator('se-elix-alert-dialog button').first().isVisible())await press('Enter')
await A('se-text#sidepanel_handle');await settle();await A('#layer_new');await settle();await inspect(p,w+'-adding')
console.log(w,await p.locator('se-elix-prompt,dialog:visible,input:visible').evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().left>0).map(e=>e.outerHTML.slice(0,150))).then(a=>a.slice(-8)))
await press('Escape');await settle();if(await p.locator('#layer_new').isVisible())await A('se-text#sidepanel_handle')
await A('#tools_rect');await settle();await inspect(p,w+'-rectTool');await e.capture('rectTool')
}
run({probe})
