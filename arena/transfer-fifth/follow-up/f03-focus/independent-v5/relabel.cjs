const { launch, screens, editor, snapshot } = require('../../../private/svg/editor.cjs')
async function run(idx,b){
 const errors=[];const {page:p,act,open,settle,shape,save}=await editor(b,'../app/dist/editor',screens[idx],errors)
 const get=async (k)=>{await settle();let ss=await p.evaluate(()=>{
 const c=svgEditor.svgCanvas, a=document.activeElement,v=document.querySelector('#text')
 return [a.id||a.tagName,c.getMode(),c.getSelectedElements().filter(Boolean).map(e=>e.id),[...document.querySelectorAll('#svgcontent text')].map(e=>[e.id,e.textContent]),[v.value,v.selectionStart,v.selectionEnd],c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),document.querySelector('#elem_id').value]});console.log(k,JSON.stringify(ss));return ss[0]}
 const key=async k=>{await p.keyboard.press(k);return get(k)}
 await open('bay.svg','teak');await get('open');await act('#tool_undo');await act('#tool_redo');await shape('lagoon')
 for(let i=0;i<22;i++)if(await key('Tab')==='elem_id')break
 await key('End');await key('q');await key('Tab');await key('Shift+Tab')
 await key('Control+a');await p.keyboard.type('Rock');await get('replace');await key('Tab')
 await key('Control+a');const cdp=await p.context().newCDPSession(p);await cdp.send('Input.imeSetComposition',{text:'灣',selectionStart:1,selectionEnd:1});await get('灣')
 await cdp.send('Input.insertText',{text:'灣港'});await get('commit');await key('Tab')
 await p.waitForTimeout(1000);await get('delay')
 console.log(await p.locator('#svgcontent rect').evaluate(e=>e.outerHTML))
 for(const action of ['undo','undo','undo','redo','redo','redo']){await act('#tool_'+action);await get(action);console.log(await p.locator('#svgcontent rect').evaluateAll(els=>els.map(e=>e.outerHTML)))}
 await p.context().close()
}
;(async()=>{const b=await launch();try{for(const i of process.argv.slice(2))await run(+i,b)}finally{await b.close()}})()
