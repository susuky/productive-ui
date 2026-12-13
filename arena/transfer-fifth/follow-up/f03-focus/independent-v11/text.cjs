const {run,fields,eq,state}=require('./lab.cjs')
const word=(s,id='ink')=>fields(s,id)?.str
const ime=async(e,text)=>e.cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
const commit=async(e,text)=>e.cdp.send('Input.insertText',{text})
async function traceText(e,log) {
e.p.on('console',m=>{if(m.text().startsWith('TEXT OBS'))log('browser',JSON.parse(m.text().slice(8)))})
await e.p.evaluate(()=>{for (const k of ['compositionstart','compositionupdate','compositionend','input','keydown','keyup'])document.addEventListener(k,e=>{
if(e.target.id==='text')console.log('TEXT OBS'+JSON.stringify([k,e.key||e.data,e.inputType,e.isComposing,e.isTrusted]))},true)})
}
function compose(modifier) {return async({fresh,w,m,check,log})=>{
const e=await fresh(),{text,K,press,capture,undo,redo,download,image}=e
await traceText(e,log)
await text('ink',1);await press('End');const base=await capture('原始')
await ime(e,'ㄓ');await ime(e,'ㄓㄨ');await ime(e,'')
const cancel=await capture('取消ㄓㄨ')
check('取消不變',eq(base.items,cancel.items)&&base.undo===cancel.undo, [word(cancel),cancel.undo])
await ime(e,'ㄏ');await ime(e,'ㄏㄞ');await commit(e,'海')
let one=await capture('海')
check('第一次提交',word(one)==='Lark海'&&one.undo===base.undo+1,[word(one),one.undo])
await ime(e,'ㄈ');await ime(e,'ㄈㄥ');await commit(e,'風')
let two=await capture('風')
check('第二次提交',word(two)==='Lark海風'&&two.undo===base.undo+2,[word(two),two.undo])
await press(modifier+'+z')
let u=await capture('鍵盤 Undo')
check(modifier+'+Z',word(u)===word(one)&&u.undo===one.undo&&u.redo===1,[word(u),u.undo,u.redo,u.focus])
await press(modifier+'+y')
let r=await capture('鍵盤 Redo')
check(modifier+'+Y',word(r)===word(two)&&r.undo===two.undo&&r.redo===0,[word(r),r.undo,r.redo,r.focus])
await press(modifier+'+z');await press(modifier+'+Shift+z')
let r2=await capture('鍵盤 Shift+Z')
check(modifier+'+Shift+Z',word(r2)===word(two)&&r2.undo===two.undo&&r2.redo===0,[word(r2),r2.undo,r2.redo,r2.focus])
await undo();let u2=await capture('工具列 Undo')
check('工具列撤銷風',word(u2)==='Lark海'&&u2.undo===one.undo,[word(u2),u2.undo,u2.focus])
await redo();let r3=await capture('工具列 Redo')
check('工具列復原風',word(r3)==='Lark海風'&&r3.undo===two.undo,[word(r3),r3.undo,r3.focus])
await image('done');await download('IME','#tool_save')
}}
async function typing({fresh,check,log}) {
const e=await fresh(),{p,text,press,K,capture,undo,redo,download,pt,A,settle,image}=e
await traceText(e,log)
await text('ink');await press('End');await K.type('spur');await press('ArrowLeft');await K.type('70');
let r=await capture('連續輸入中插')
check('立即定位後插入',word(r)==='Larkspu70r',[word(r),r.caret,r.focus])
await press('Home');await K.type('F');await press('End');await press('Backspace');await K.type('!');
let r2=await capture('首尾')
check('首尾與刪除',word(r2)==='FLarkspu70!',[word(r2),r2.caret])
await undo();const u=await capture('工具列撤銷')
check('快速輸入工具列撤銷',word(u)!==word(r2)&&u.redo===1,[word(u),u.redo])
await redo();const rr=await capture('工具列重做')
check('快速輸入工具列重做',word(rr)===word(r2)&&rr.redo===0,[word(rr),rr.redo])
await A('#tool_text')
let box=await p.locator('#svgcontent').boundingBox()
await pt(box.x+115,box.y+131);await K.type('Zeal');await press('ArrowLeft');await K.type('3')
let nn=await capture('新字')
let added=nn.items.find(i=>i.tag==='text'&&!r2.items.some(j=>i.id===j.id))
check('新建文字快速輸入',added?.str==='Zea3l',[added?.id,added?.str,nn.caret])
await press('End');await ime(e,'ㄉ');await commit(e,'島');await ime(e,'ㄔ');await ime(e,'')
let nn2=await capture('新字注音與取消')
check('新字提交取消',word(nn2,added?.id)==='Zea3l島',[word(nn2,added?.id),nn2.caret])
await press('Escape');await settle();await image('done')
let file=await download('typed');const other=await fresh(file.file,'brick'),re=await other.capture('重開')
check('重開文字保留',word(re,added?.id)==='Zea3l島'&&word(re)==='FLarkspu70!',[word(re,added?.id),word(re)])
if(added){await other.text(added.id);await other.press('Home');await other.K.type('x');let end=await other.capture('重開續寫');check('續寫',word(end,added.id)==='xZea3l島',word(end,added.id));await other.download('continued')}
}
run({ctrl:compose('Control'),meta:compose('Meta'),typing})
