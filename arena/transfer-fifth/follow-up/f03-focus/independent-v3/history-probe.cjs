const {launch,editor,selection}=require('../../../private/svg/editor.cjs')
const fs=require('fs')
;(async()=>{const b=await launch();try{
for(const size of [[320,480],[1440,900]]) {
let {page:p,act,open,settle}=await editor(b,'../app/dist/editor',size)
let w=size[0]
await open('../../../private/svg/fixtures/tags.svg','tag')
async function report(action){
 await settle()
 let x=await p.evaluate(()=> {
 let e=document.activeElement
 return [e.id||e.tagName,e.shadowRoot?.activeElement?.id,document.querySelector('#tag').getAttribute('x'),document.querySelector('#seal').getAttribute('cy'),document.querySelector('#tool_undo').outerHTML.slice(0,240),document.querySelector('#tool_redo').outerHTML.slice(0,240)]
 })
 console.log(w,action,...x.slice(0,4),await selection(p));if(action==='ArrowRight')console.log(x.slice(-2))
 return x[0]
}
await act('#tag');await report('select')
await p.keyboard.press('ArrowRight');await report('ArrowRight')
for(let target of ['tool_undo','tool_redo']){
 let f
 for(let i=0;i<35;i++){
 await p.keyboard.press('Tab');f=await report('Tab')
 if(f===target)break
 }
 if(f===target){
 let key=target==='tool_undo'?'Enter':'Space'
 await p.keyboard.press(key);await report(key)
 }else break
}
await act('#seal');await report('select2')
await p.keyboard.press('ArrowDown');await report('ArrowDown')
await act('#tool_undo');await report('undo')
await act('#main_button');console.log(w,await p.evaluate(()=>[...document.querySelectorAll('[id^=tool_save]')].map(e=>e.outerHTML.slice(0,200))))
await p.context().close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
