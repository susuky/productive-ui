const {run,screens,out,editor,variants,state,record}=require('./lib.cjs')
async function main(){
await run('key-undo',['test','first'],[screens[0]],async({kind,size,dir,log,page,shape,note,act,settle,save,browser,open})=>{
await shape('tag')
await page.keyboard.press('ArrowRight');await note('moved')
log.order=[]
for(let i=0;i<24;i++){
await page.keyboard.press('Tab')
const target=await page.evaluate(()=>document.activeElement.id)
log.order.push(target);if(target==='tool_undo')break
}
await note('tab-undo',true)
await page.keyboard.press('Enter');await note('undo',true)
await shape('seal');await note('clicked-seal',true)
await page.keyboard.press('ArrowRight');await note('arrow-right',true)
log.save=await save(out(dir,'after-arrow.svg'))
})
await run('touch-edit',['test','base','first'],screens.slice(1),async({kind,size,dir,log,page,shape,note,act,settle,save,browser,open})=>{
const clean=await editor(browser,variants[kind],size,log.errors)
try{
await clean.open(out('text-'+kind+'-'+size[0],'first.svg'),'tag')
const {page:p,act:tap,settle:wait}=clean
async function inspect(name){
await wait();const s=await state(p);log.events.push({name,...s});record(dir,'trace.json',log)
await p.screenshot({path:out(dir,name+'.png')});console.log(dir,name,s.focus,s.selected,s.texts.map(t=>t.text))
return s}
await inspect('fresh-open')
await tap('#tool_text')
await tap('#svgcontent text')
await inspect('text-tool-tap')
await p.keyboard.press('End');await p.keyboard.type('Q');await inspect('after-input')
await tap('#tool_select');await inspect('committed')
log.save=await clean.save(out(dir,'retry.svg'))
}finally{await clean.page.context().close()}
})
}
main()
