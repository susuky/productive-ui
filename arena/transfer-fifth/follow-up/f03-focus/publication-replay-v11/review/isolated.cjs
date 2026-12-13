const {run,fields,eq,state}=require('./lab.cjs')
const word=(s,id='ink')=>fields(s,id)?.str
const ime=async(e,text)=>e.cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
const commit=async(e,text)=>e.cdp.send('Input.insertText',{text})
async function traceText(e,log) {
e.p.on('console',m=>{if(m.text().startsWith('TEXT OBS'))log('browser',JSON.parse(m.text().slice(8)))})
await e.p.evaluate(()=>{for (const k of ['compositionstart','compositionupdate','compositionend','input','keydown','keyup'])document.addEventListener(k,e=>{
if(e.target.id==='text')console.log('TEXT OBS'+JSON.stringify([k,e.key||e.data,e.inputType,e.isComposing,e.isTrusted]))},true)})
}
function pair(a,b,reenter=false){return async({fresh,check,log})=>{
const e=await fresh(),{text,press,undo,redo,capture,download,settle}=e
await traceText(e,log);await text('ink');await press('End');await ime(e,'ㄆ');await commit(e,'坡');let base=await capture('提交坡')
check('初始提交',word(base)==='Lark坡'&&base.undo===2)
if(a==='tool')await undo();else await press(a)
await settle();let u=await capture(a)
check('單次還原',word(u)==='Lark'&&u.undo===1&&u.redo===1,[word(u),u.undo,u.redo,u.focus])
if(reenter){await text('ink');await capture('再點文字')}
if(b==='tool')await redo();else await press(b)
await settle();let r=await capture(b)
check('單次重做',word(r)==='Lark坡'&&r.undo===2&&r.redo===0,[word(r),r.undo,r.redo,r.focus])
await download('result')
}}
run({shift:pair('Control+z','Control+Shift+Z'),mac:pair('Meta+z','Meta+Shift+Z'),macY:pair('Meta+z','Meta+y'),board:pair('tool','tool'),again:pair('Control+z','Control+Shift+Z',true),againM:pair('Meta+z','Meta+y',true)})
