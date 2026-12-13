const {run,eq,fields,state}=require('./lab3.cjs')
const f=(s,id)=>fields(s,id)
async function focus({fresh,w,m,check,log}){
const e=await fresh(),{p,A,K,select,press,attr,undo,redo,settle,capture,download,image}=e
await select('brick')
let original=await capture('選矩形')
check('矩形選取',eq(original.selection,['brick']))
for(let [key,value,done,field] of [['elem_id','redleaf','Tab','id'],['elem_class','twig','Enter','class'],['selected_x','21','Tab','x'],['selected_y','18','Enter','y'],['rect_width','39','Tab','width'],['rect_height','29','Enter','height'],['angle','17','Enter','transform']]){
if(key!=='elem_id')await select('redleaf')
await A('#'+key+' input');await press('Control+a');await K.type(value);await press(done);await settle()
let after=await capture(key+' '+done);let ref=f(after,'redleaf')
check(key+' 正確提交',ref&&(key==='angle'?ref.transform?.includes('17'):ref[field]===value),[ref?.[field],after.selection,after.focus])
await select('button');let re=await capture(key+' 選圓形')
await press('ArrowRight');await settle();let moved=await capture(key+' 移圓形')
check(key+' 後改選移動',eq(moved.selection,['button'])&&+f(moved,'button')?.cx===+f(re,'button')?.cx+1&&eq(f(moved,'redleaf'),ref),[re.focus,moved.focus,moved.selection,f(re,'button')?.cx,f(moved,'button')?.cx])
}
await image('focus');await download('attributes')
await select('redleaf');await A('#elem_id input');await press('Control+a');await K.type('button');await press('Tab');await settle()
let dupe=await capture('嘗試重複 ID')
let ids=dupe.items.map(e=>e.id)
check('重複 ID 拒絕重號',new Set(ids).size===ids.length,ids)
check('重號後保留原 ID',!!f(dupe,'redleaf'),ids)
await download('dupe')
await select('button');await press('ArrowDown');await settle();let moved=await capture('移動前置')
await undo();let u=await capture('工具還原');await redo();let r=await capture('工具重做')
check('工具還原重做',+f(u,'button')?.cy===+f(moved,'button')?.cy-1&&eq(moved.items,r.items),[f(u,'button')?.cy,f(moved,'button')?.cy,r.focus])
await select('ink');await press('ArrowRight');await settle();let end=await capture('工具還原重做後切換')
check('切換再移動',+f(end,'ink')?.x===+f(r,'ink')?.x+1||!!f(end,'ink')?.transform,[r.focus,end.selection,f(end,'ink')?.x])
await e.text('ink');await press('End');await K.type('k45');let rt=await capture('再次輸入')
check('再次輸入',f(rt,'ink')?.str==='Larkk45',f(rt,'ink')?.str)
await download('focusEdit','#tool_save')
}
async function keytools({fresh,check,log,w,m}){
const e=await fresh(),{p,A,K,press,select,settle,drag,hit,capture,image,download}=e
await select('brick');await press('ArrowRight');await settle();let s=await capture('準備')
if(m){
const begin=await p.locator('#tools_top').evaluate(e=>e.scrollLeft)
const r=await p.locator('#tool_redo').boundingBox()
await drag(r.x+30,r.y+20,110,r.y+20)
let q=await capture('滑過Redo');let end=await p.locator('#tools_top').evaluate(e=>e.scrollLeft)
check('滑過重做不觸發',s.undo===q.undo&&s.redo===q.redo&&eq(q.items,s.items),[begin,end,q.undo])
const u=await p.locator('#tool_undo').boundingBox()
if(u.x+15>=105){await drag(u.x+15,u.y+20,w-16,u.y+20);let x=await capture('滑過Undo');check('滑過還原不觸發',s.undo===x.undo&&s.redo===x.redo&&eq(x.items,s.items),[u,x.undo])}
}
let reached=[]
for(let i=0;i<34;i++){await press('Tab');let a=await p.evaluate(()=>document.activeElement.id||document.activeElement.localName);reached.push(a);if(a==='tool_undo')break}
log('Tab 路徑',reached);check('Tab 可達還原',reached.at(-1)==='tool_undo',reached)
if(reached.at(-1)!=='tool_undo')await p.locator('#tool_undo').focus()
await press('Enter');await settle();let u=await capture('Enter 還原')
check('鍵盤還原',u.undo===s.undo-1&&+f(u,'brick')?.x===16,[u.undo,f(u,'brick')?.x,u.focus])
await press('Tab');let to=await p.evaluate(()=>document.activeElement.id);log('Tab 到重做',to)
if(to!=='tool_redo'){for(let i=0;i<30;i++){await press('Tab');if(await p.evaluate(()=>document.activeElement.id==='tool_redo'))break}}
if(!await p.evaluate(()=>document.activeElement.id==='tool_redo'))await p.locator('#tool_redo').focus()
await press('Space');await settle();let r=await capture('Space 重做')
check('鍵盤重做',eq(s.items,r.items)&&r.undo===s.undo,[r.undo,r.focus,f(r,'brick')?.x])
await select('button');await press('ArrowDown');await settle();let end=await capture('回畫布')
check('回畫布移動',f(end,'button')?.cy==='29'&&end.selection?.includes('button'),[f(end,'button')?.cy,end.focus,end.selection])
await image('after');await download('keyboard')
}
async function numeric({fresh,w,check,log}){
const e=await fresh(),{p,A,K,press,select,undo,redo,capture,download,settle}=e
await select('explicit');const init=await capture('原始')
await A('#selected_x input');await press('Control+a');await K.type('36');await press('Enter');await settle()
let after=await capture('逐鍵 36')
check('逐鍵輸入位置',f(after,'explicit')?.x==='36 57 77 103',f(after,'explicit')?.x)
await undo();let u=await capture('第一次 Undo');check('一次回復 X',eq(f(u,'explicit'),f(init,'explicit')),[f(u,'explicit')?.x,u.undo])
await download('undo1')
for(let i=0;i<3&&u.undo>init.undo;i++){await undo();u=await capture('繼續 Undo '+i)}
check('完整回復 X',eq(f(u,'explicit'),f(init,'explicit')),[f(u,'explicit')?.x,u.undo])
for(let i=0;i<3&&u.redo>0;i++){await redo();u=await capture('Redo '+i)}
check('完整重做 X',eq(f(u,'explicit'),f(after,'explicit')),[f(u,'explicit')?.x,u.undo]);await download('redo')
}
run({focus,keytools,numeric})
