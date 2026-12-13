const {run,state,eq}=require('./lab3.cjs')
async function toggle({fresh,check,w,m,log}){
const e=await fresh(),{p,select,doClick,capture,download,A,drag,undo,redo,image}=e
await doClick('palette-toggle');await doClick('palette-multi')
for(const [id,expected] of [['brick',['brick']],['button',['brick','button']],['button',['brick']],['flag',['brick','twins']],['flag',['brick']],['button',['brick','button']]]){
await select(id);let s=await capture('點選 '+id)
check('選取 '+id,eq(s.selection,expected),[s.selection,expected])}
await image('multi')
await doClick('palette-toggle')
await doClick('tool_group_elements');let group=await capture('成群')
let g=group.items.find(e=>e.tag==='g'&&e.id!=='twins')
check('雙物件群組',!!g&&await p.locator('#svgcontent #'+g.id+' > *').count()===2,[g,group.selection])
await download('pair')
let controls=await p.evaluate(()=>[...document.querySelectorAll('se-button')].filter(e=>e.id.includes('group')).map(e=>[e.id,e.title,e.getBoundingClientRect().width]))
log('控制',controls)
await undo()
if(m){
const prior=await capture('Undo後可用Redo');const b=await p.locator('#tool_redo').boundingBox()
if(b.x<105||b.x>w-16)await p.locator('#tool_redo').scrollIntoViewIfNeeded()
const d=await p.locator('#tool_redo').boundingBox()
await drag(d.x+18,d.y+21,112,d.y+21)
const after=await capture('滑過可用Redo')
check('滑過可用重做',after.redo===prior.redo&&after.undo===prior.undo&&eq(after.items,prior.items),[prior.undo,prior.redo,after.undo,after.redo])
}
await redo();const r=await capture('重做成群')
check('重做群組',eq(r.items,group.items))
}
run({toggle})
