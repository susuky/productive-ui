const {run,screens,record}=require('./lib.cjs')
run('move',['test','first','base'],screens,async({kind,size,dir,log,page,shape,note,act})=>{
const init=await note('opened')
if(kind==='test'&&size[0]===1440){
 const controls=await page.evaluate(()=>Array.from(document.querySelectorAll('[id]')).filter(e=>/undo|redo|palette|color|text|tool_select|opacity|fill/i.test(e.id)).map(e=>({id:e.id,tag:e.localName,name:e.title||e.getAttribute('aria-label'),children:e.children.length,shown:e.offsetWidth>0,shadow:e.shadowRoot?.innerHTML?.slice(-350)})))
 record(dir,'controls.json',controls);console.log(controls.filter(x=>x.shown).map(x=>x.id))
}
await shape('tag');await note('picked-tag')
await page.keyboard.press('ArrowRight');await note('tag-right')
await act('#tool_undo');await note('toolbar-undo',true)
await shape('seal');await note('picked-seal')
await page.keyboard.press('ArrowRight');await note('seal-right',true)
await act('#tool_undo');await note('seal-undo')
await act('#tool_redo');await note('seal-redo',true)
})
