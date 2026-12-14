const {run}=require('./run.cjs')
run('group2',async a=>{
const s=async l=>{await a.settle();return a.state(l)}
await a.open();await a.pick('ice');await a.pick('sun',true);await s('selected')
if(a.w===1440)console.log(await a.p.locator('[id*=group]:visible').evaluateAll(els=>els.map(el=>el.outerHTML.slice(0,180))))
await a.ui('#tool_group_elements');await s('group');await a.undo();await s('undo');await a.redo();await s('redo');await a.pick('ice');await a.ui('#tool_ungroup');await s('ungroup')
await a.ui('se-text#sidepanel_handle');await a.ui('#layer_new');await a.settle();await a.shot('add')
if(a.w===1440)console.log(await a.p.evaluate(()=>[document.activeElement.outerHTML.slice(0,230),document.querySelector('#layer_new').outerHTML,Array.from(document.querySelectorAll('[id]')).filter(el=>/dialog|prompt/.test(el.id)).map(el=>el.outerHTML.slice(0,130))]))
await a.p.locator('input:visible').filter({visible:true}).first().waitFor()
await a.shot('modal');await a.keys('Enter');await s('created');await a.ui('se-text#sidepanel_handle')
await a.save('objects')
})
