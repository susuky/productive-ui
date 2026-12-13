const {run,screens}=require('./lib.cjs')
run('tab',['test','first','base'],[screens[0]],async({kind,dir,log,page,shape,note,act,settle})=>{
await shape('tag');await page.keyboard.press('ArrowRight');await note('tag-right')
log.order=[]
async function tabUntil(id,dir='Tab'){
for(let i=0;i<65;i++){
await page.keyboard.press(dir)
const target=await page.evaluate(()=>[document.activeElement?.id||document.activeElement.localName,document.activeElement.matches(':focus-visible'),document.activeElement?.shadowRoot?.activeElement?.localName])
log.order.push(target)
if(target[0]===id)return true
if(i>10&&log.order.length>1&&log.order.slice(-10).every(x=>x[0]===target[0]))break
}
return false}
if(!await tabUntil('tool_undo')){await note('undo-unreachable',true);console.log(kind,log.order.map(x=>x[0]).join(' '));return}
await note('tab-into-undo',true)
await page.keyboard.press('Enter');await note('enter-undo',true)
if(!await tabUntil('tool_redo'))return await note('redo-unreachable',true)
await note('tab-into-redo')
await page.keyboard.press('Space');await note('space-redo',true)
if(!await tabUntil('tool_undo','Shift+Tab'))return await note('shift-tab-failed',true)
await page.keyboard.press('Space');await note('space-undo')
if(!await tabUntil('tool_redo'))return await note('tab-return-failed',true)
await page.keyboard.press('Enter');await note('enter-redo',true)
await shape('seal');await page.keyboard.press('ArrowRight');await note('after-keyboard-redo-then-seal-right',true)
})
