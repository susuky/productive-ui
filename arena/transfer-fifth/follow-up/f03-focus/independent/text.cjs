const {run,screens,out,editor,variants,state,record}=require('./lib.cjs')
run('text',['test','base','first'],screens,async({kind,size,dir,log,page,shape,note,act,settle,save,browser})=>{
await note('opened')
await act('#tool_text')
const pt=await page.locator('#svgcontent').evaluate(el=>{const p=new DOMPoint(32,99).matrixTransform(el.getScreenCTM());return [p.x,p.y]})
log.origin=pt
if(size[0]<600)await page.touchscreen.tap(...pt);else await page.mouse.click(...pt)
await note('insertion',true)
const kb=page.keyboard
await kb.type('AB');await note('AB')
await kb.press('ArrowLeft');await kb.insertText('臺');await note('left-and-type')
await kb.press('ArrowRight');await kb.insertText('灣');await note('right-and-type')
await kb.press('End');await kb.type('Z');await note('typed',true)
await act('#tool_select')
const t=await note('committed',true)
log.save1=await save(out(dir,'first.svg'));await note('saved')
if(!t.texts.length)return
const fresh=await editor(browser,variants[kind],size,log.errors)
try{
await fresh.open(out(dir,'first.svg'),'tag')
async function check(name){
 await fresh.settle();const s=await state(fresh.page);log.events.push({name,...s});record(dir,'trace.json',log)
 await fresh.page.screenshot({path:out(dir,name+'.png')})
 console.log(dir,name,s.focus,s.selected,s.texts.map(t=>t.text))
 return s
}
await check('reopened')
const text=fresh.page.locator('#svgcontent text').first()
if(size[0]<600){await text.tap();await text.tap()}else await text.dblclick()
await check('editable-again')
await fresh.page.keyboard.press('End')
await fresh.page.keyboard.type('Q')
await check('edited-again')
await fresh.act('#tool_select')
await check('second-commit')
log.save2=await fresh.save(out(dir,'second.svg'))
}finally{await fresh.page.context().close()}
})
