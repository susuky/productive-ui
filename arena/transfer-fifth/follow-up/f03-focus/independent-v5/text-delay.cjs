const { launch, screens, editor, snapshot } = require('../../../private/svg/editor.cjs')
async function run(idx,b){
 const errors=[];const {page:p,act,open,settle,shape,save}=await editor(b,'../app/dist/editor',screens[idx],errors)
 const get=async (k)=>{await settle();let ss=await p.evaluate(()=>{
 const c=svgEditor.svgCanvas, a=document.activeElement,v=document.querySelector('#text')
 return [a.id||a.tagName,c.getMode(),c.getSelectedElements().filter(Boolean).map(e=>e.id),[...document.querySelectorAll('#svgcontent text')].map(e=>[e.id,e.textContent]),[v.value,v.selectionStart,v.selectionEnd],c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),document.querySelector('#elem_id').value]});console.log(k,JSON.stringify(ss));return ss[0]}
 const key=async k=>{await p.keyboard.press(k);return get(k)}
 await open('bay.svg','teak');await get('open')
 for(const method of ['text-tool']){
 if(method==='text-tool'){await act('#tool_text');await act('#svgcontent #pier');await get('text tool')}
 if(method==='double'){if(idx){const b=await p.locator('#svgcontent #pier').boundingBox(); const tap=()=>p.touchscreen.tap(b.x+11,b.y+12);await tap();await tap()}else await p.locator('#svgcontent #pier').dblclick();await get('Double')}
 if(method==='triple'){for(let j=0;j<3;j++){await act('#svgcontent #pier');await get('each tap')}}
 if(await p.evaluate(()=>svgEditor.svgCanvas.getMode()==='textedit')){await key('End');await key('ArrowLeft');await key('k');await act('#tool_select');await p.waitForTimeout(1200);await get('select');await act('#tool_undo');await get('Undo');await act('#tool_redo');await get('Redo')}
 await act('#tool_select');await shape('lagoon')
 }
 console.log(errors);await p.context().close()
}
;(async()=>{const b=await launch();try{for(const i of process.argv.slice(2))await run(+i,b)}finally{await b.close()}})()
