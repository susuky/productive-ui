const {run,eq,fields,state}=require('./lab3.cjs')
const doc=z=>[z.title,z.size,z.layers,z.items]
const sameDoc=(a,b)=>eq(doc(a),doc(b))
const name=z=>z?.title
async function cycle({fresh,w,m,check,log}) {
const e=await fresh(null),{capture,open,download,undo,redo,select,press,settle,image}=e
const zero=await capture('空白')
check('實際視窗',zero.viewport[0]===w&&zero.viewport[1]===(w===1440?900:w===390?640:480),zero.viewport)
await open('data/Quill.svg','brick');const a=await capture('A')
check('開 A',a.title==='Quill.svg'&&eq(a.size,['240','160'])&&eq(a.layers,['Garden']),doc(a).slice(0,3))
await undo();let z=await capture('Undo 回空白')
check('空白標題尺寸圖層',sameDoc(z,zero),[doc(z).slice(0,3),doc(zero).slice(0,3)])
let b0=await download('empty','#tool_save')
check('空白檔名',b0.filename==='untitled.svg',b0)
await redo();let ra=await capture('Redo 回 A')
check('空白→A 重做',sameDoc(ra,a),doc(ra).slice(0,3))
let savedA=await download('A')
check('A 另存檔名',savedA.filename==='Quill.svg',savedA)
await select('brick');await press('ArrowRight');await settle();let mod=await capture('改 A')
check('A 有改動',!sameDoc(a,mod),fields(mod,'brick'))
await open('data/Air.svg','kite');let b=await capture('開 B')
check('B 名稱尺寸圖層',b.title==='Air.svg'&&eq(b.size,['168','127'])&&eq(b.layers,['Air Blue','Flying']),doc(b).slice(0,3))
for(const [i,cmd,expected,action] of [['backA',undo,mod,'#tool_save'],['forthB',redo,b,'#tool_save_as'],['backAas',undo,mod,'#tool_save_as'],['forthBsave',redo,b,'#tool_save']]){
await cmd();let current=await capture(i);check(i+' 顯示內容',sameDoc(current,expected),[doc(current).slice(0,3),current.layerList])
let d=await download(i,action);check(i+' 下載名稱',d.filename===name(expected),[d.filename,name(expected)])
if(i==='forthBsave'){
const r=await fresh(d.file,'kite'),re=await r.capture('B 重開');check('B 重開',eq(re.size,b.size)&&eq(re.layers,b.layers)&&eq(re.items,b.items),doc(re).slice(0,3))
await r.select('kite');await r.press('ArrowDown');await r.settle();let v=await r.capture('B 續編');check('B 重開可編',v.undo===re.undo+1&&!eq(re.items,v.items),[fields(re,'kite'),fields(v,'kite')]);await r.download('editB')
}
}
await image('B')
}
async function blank({fresh,w,m,check,log}){
const e=await fresh(),{A,p,capture,settle,download,open,undo,redo,image}=e
await A('#main_button');await A('#tool_clear');await settle()
log('dialog',await p.locator('se-elix-alert-dialog').evaluateAll(els=>els.map(e=>e.textContent)))
const ok=p.locator('se-elix-alert-dialog button').first()
if(m)await ok.tap();else await ok.click()
await settle();const start=await capture('主選單新檔')
check('新檔清空內容',!start.items.length&&start.title!=='Quill.svg'&&start.undo===0,[start.title,start.size,start.layers,start.undo])
const new1=await download('new');check('新檔另存名稱',new1.filename==='untitled.svg',new1)
await open('data/Air.svg','kite');let b=await capture('開 B')
await undo();let u=await capture('Undo 回新檔')
check('Undo 回新檔',sameDoc(start,u),[doc(start).slice(0,3),doc(u).slice(0,3)])
await redo();let r=await capture('Redo 回 B')
check('Redo 回 B',sameDoc(r,b),doc(r).slice(0,3));await download('afterNew','#tool_save')
}
function cancel(native) {return async({fresh,w,check,log,trace})=>{
const e=await fresh(),{p,A,cdp,capture,settle,download,open,select,press}=e
await select('brick');await press('ArrowDown');await settle()
let pre=await capture('取消前')
let events=[]
p.on('console',m=>{if(m.text().startsWith('FILEOBS'))events.push(m.text())})
await p.evaluate(()=>{for(let type of ['change','cancel','input'])document.addEventListener(type,e=>{if(e.target.type==='file')console.log('FILEOBS '+type+' '+e.isTrusted+' '+e.target.files.length)},true)})
if(native){
cdp.on('Page.fileChooserOpened',e=>events.push('CDP '+e.mode))
await cdp.send('Page.enable');await cdp.send('Page.setInterceptFileChooserDialog',{enabled:true,cancel:true});await A('#main_button');await A('#tool_open');await settle();await cdp.send('Page.setInterceptFileChooserDialog',{enabled:false})
}else {
await A('#main_button');let chooser=p.waitForEvent('filechooser');await A('#tool_open');let got=await chooser
await got.setFiles([]);await settle()
}
log('選檔事件',events)
const after=await capture('取消後')
check('取消保留文件與歷史',sameDoc(pre,after)&&pre.undo===after.undo&&pre.redo===after.redo,[doc(after).slice(0,3),after.undo])
check('取消無錯誤',trace.errors.length===0,trace.errors);await download('afterCancel','#tool_save')
await open('data/Air.svg','kite');let again=await capture('正常可再開')
check('取消後繼續開檔',again.title==='Air.svg'&&!!fields(again,'kite'),[again.title,again.layers])
}}
run({cycle,blank,cancel:cancel(true),emptyChoice:cancel(false)})
