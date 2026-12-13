const {run,fields,eq,state}=require('./lab3.cjs')
const word=(s,id='ink')=>fields(s,id)?.str
const ime=async(e,text)=>e.cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
const commit=async(e,text)=>e.cdp.send('Input.insertText',{text})
async function traceText(e,log) {
e.p.on('console',m=>{if(m.text().startsWith('TEXT OBS'))log('browser',JSON.parse(m.text().slice(8)))})
await e.p.evaluate(()=>{for (const k of ['compositionstart','compositionupdate','compositionend','input','keydown','keyup'])document.addEventListener(k,e=>{
if(e.target.id==='text')console.log('TEXT OBS'+JSON.stringify([k,e.key||e.data,e.inputType,e.isComposing,e.isTrusted]))},true)})
}
function redoChain(modifier,key,reenter){return async({fresh,w,check,log})=>{
 const e=await fresh(),{text,press,capture,download,settle}=e
 await traceText(e,log);await text('ink');await press('End');await ime(e,'ㄒ');await commit(e,'雪')
 let s=await capture('雪')
 await press(modifier+'+z');await settle();let u=await capture('撤銷')
 check('撤銷',word(u)==='Lark'&&u.redo===1,[word(u),u.redo])
 if(reenter)await text('ink')
 await press(modifier+'+'+key);await settle();let r=await capture('重做')
 check('重做',word(r)==='Lark雪'&&r.undo===s.undo&&r.redo===0,[word(r),r.undo,r.redo]);await download('redo')
}}
function onlyNav(id,old=false){return async({fresh,w,check,log})=>{
 let filename=old?'../output/v11/native/layout2-'+id+'-'+w+'/translated.svg':'native/r2-'+id+'-'+w+'-translated.svg'
 let e=await fresh(filename,id),before=await e.capture('前')
 await e.text(id,1)
 for(let key of ['Home','ArrowRight','End','ArrowLeft','ArrowUp','ArrowDown'])await e.press(key)
 await e.settle();let nav=await e.capture('後')
 check('純移動',eq(before.items,nav.items)&&before.undo===nav.undo&&before.redo===nav.redo,[nav.undo,nav.redo])
 await e.download('plain','#tool_save')
 let saved=await e.capture('存檔後')
 check('保存導航',eq(before.items,saved.items)&&before.undo===saved.undo,[saved.undo,saved.redo])
}}
run({ctrlY:redoChain('Control','y',false),insideCtrlY:redoChain('Control','y',true),insideMetaShift:redoChain('Meta','Shift+Z',true),oldTide:onlyNav('tide',true),oldBell:onlyNav('bell',true),newVerse:onlyNav('verse'),newRelative:onlyNav('relative'),plainList:onlyNav('explicit')})
