const {run,state,eq,fields}=require('./lab3.cjs')
async function groupColor({fresh,check,w,m,log}){
const e=await fresh(),{p,A,select,doClick,capture,download,undo,redo,image,settle}=e
await doClick('palette-toggle');await doClick('palette-multi');await select('brick');await select('flag')
let s=await capture('原選取');check('已選群組矩形',eq(s.selection,['brick','twins']),s.selection)
let loc=await e.hit('flag');log('目標',await p.evaluate(([x,y])=>{let t=document.elementFromPoint(x,y);return [x,y,t.id,t.parentNode.id]},loc))
await select('flag');let after=await capture('取消群組')
log('實際選取狀態',await p.locator('#palette-scope').textContent())
check('取消群組',eq(after.selection,['brick']),after.selection)
await image('before');await A('[data-color="#000000"]');await settle();let applied=await capture('黑色');await image('after')
let before=['flag','dart'].map(id=>fields(s,id).paint),newcolors=['flag','dart'].map(id=>fields(applied,id).paint)
check('應只變矩形',fields(applied,'brick').paint==='rgb(0, 0, 0)'&&eq(before,newcolors),[before,newcolors,fields(applied,'twins')])
await download('unexpected')
await undo();let u=await capture('還原');check('一次還原',eq(u.items,s.items),u.undo)
await redo();let r=await capture('重做');check('一次重做',eq(r.items,applied.items),r.undo)
}
async function simple({fresh,w,m,check,log}){
const e=await fresh(),{p,A,select,doClick,capture,download,undo,redo,image,settle}=e
await doClick('palette-toggle');await doClick('palette-multi');await select('brick');await select('button');await doClick('palette-toggle');await doClick('tool_group_elements')
let group=await capture('兩物件群組');let g=group.items.find(e=>e.tag==='g'&&e.id!=='twins')
check('雙物件群組',!!g&&await p.locator('#svgcontent #'+g.id+' > *').count()===2,[g,group.selection])
await download('pair');await select('brick')
const cs=await p.evaluate(()=>[...document.querySelectorAll('se-button')].filter(e=>e.id.includes('group')).map(e=>[e.id,e.title,e.getBoundingClientRect().width]))
log('控制',cs)
if(await p.locator('#tool_ungroup').isVisible())await doClick('tool_ungroup');else await e.press('Control+Shift+g')
await settle();let r=await capture('拆群')
check('拆群',!fields(r,g?.id)&&!!fields(r,'brick')&&!!fields(r,'button'),[r.selection,cs]);await download('separate')
}
run({groupColor,simple})
