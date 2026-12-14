const {launch,editor}=require('../../../replay-support/editor.cjs')
const fs=require('node:fs')
;(async()=>{
const b=await launch()
try{
const e=await editor(b,process.env.SITE||'../../../reviewed-v19/site',[1440,900]),p=e.page,k=p.keyboard,cdp=await p.context().newCDPSession(p)
await e.open('repeat.svg','simple')
await e.act('#tool_text');await e.act('#svgcontent #simple')
p.on('console',m=>console.log(m.text()))
await p.evaluate(()=>{
 const t=document.querySelector('#text')
 for(const type of ['beforeinput','input','keydown','keyup','compositionstart','compositionupdate','compositionend','select']) t.addEventListener(type,ev=>{
 const mgr=window.svgEditor.svgCanvas.undoMgr
 console.log(JSON.stringify([type,ev.inputType||ev.key,ev.data,ev.isComposing,t.value,t.selectionStart,t.selectionEnd,t.selectionDirection,document.querySelector('#svgcontent #simple').textContent,mgr.getUndoStackSize(),mgr.getRedoStackSize()]))
 },true)
})
const seq=async(...args)=>{for(let key of args)await k.press(key)}
const ime=async text=>cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
await seq('Home','ArrowRight','ArrowRight','o','Backspace','Delete','End','Shift+ArrowLeft','Shift+ArrowLeft')
await ime('ㄖ');await ime('ㄖㄨ');await cdp.send('Input.insertText',{text:'如'})
await seq('Home','ArrowRight','Shift+ArrowRight')
await ime('ㄖ');await ime('ㄖㄨ');await ime('')
await seq('Control+z','Control+y','A')
}finally{await b.close()}
})()
