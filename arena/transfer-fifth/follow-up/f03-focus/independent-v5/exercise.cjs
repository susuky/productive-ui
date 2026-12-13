const { launch, screens, editor, snapshot } = require('../../../private/svg/editor.cjs')
async function run(idx,b){
 const errors=[];const {page:p,act,open,settle,shape,save}=await editor(b,'../app/dist/editor',screens[idx],errors)
 const get=async (k)=>{await settle();let ss=await p.evaluate(()=>{
 const c=svgEditor.svgCanvas, a=document.activeElement,v=document.querySelector('#text')
 return [a.id||a.tagName,c.getMode(),c.getSelectedElements().filter(Boolean).map(e=>e.id),[...document.querySelectorAll('#svgcontent text')].map(e=>[e.id,e.textContent]),[v.value,v.selectionStart,v.selectionEnd],c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),document.querySelector('#elem_id').value]});console.log(k,JSON.stringify(ss));return ss[0]}
 const key=async k=>{await p.keyboard.press(k);return get(k)}
 await open('bay.svg','teak'); await get('open')
 for(let i=0;i<30;i++)if(await key('Tab')==='tool_undo')break
 await key('Enter')
 for(let i=0;i<30;i++)if(await key('Tab')==='tool_redo')break
 await key('Space')
 await shape('lagoon');await get('circle');await key('ArrowRight')
 console.log((await snapshot(p)).shapes.lagoon)
 await act('#tool_undo');await act('#tool_redo')
 await act('#palette-toggle'); await act('#palette-multi');await act('#svgcontent #teak');await get('teak');await act('#svgcontent #lagoon');await get('lagoon')
 await act('[aria-label="Fill with #3F3F3F"]');await get('swatch');console.log((await snapshot(p)).shapes)
 await act('#palette-multi');await act('#palette-toggle');await get('closed')
 await act('#tool_undo');await get('undo');await act('#tool_redo');await get('redo')
 await act('#tool_text');const box=await p.locator('#svgcontent #teak').boundingBox()
 const click=(x,y)=>idx?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 await click(box.x+91,box.y+115);await p.keyboard.type('Sky');await get('Sky')
 const cdp=await p.context().newCDPSession(p);await cdp.send('Input.imeSetComposition',{text:'南',selectionStart:1,selectionEnd:1});await get('南')
 await cdp.send('Input.insertText',{text:'南岸'});await get('commit');await key('Escape')
 await act('#tool_select');await act('#svgcontent #pier');await act('#svgcontent #pier');await get('Double')
 await key('End');await key('ArrowLeft');await key('U');await key('Escape')
 await save('trial-'+idx+'.svg','#tool_save');await get('save')
 console.log(errors);await p.context().close()
}
;(async()=>{const b=await launch();try{for(const i of process.argv.slice(2))await run(+i,b)}finally{await b.close()}})()
