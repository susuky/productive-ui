const {run}=require('./run.cjs')
run('doc2',async a=>{
let s=async label=>{await a.settle();return a.state(label)}
await s('blank');await a.open();await s('A');await a.undo();await s('blank-undo');await a.save('blank','save');await a.redo();await s('A-redo');await a.save('A1')
await a.shot('A');await a.open('Bay 81.svg','duck');await s('B');await a.save('B','save');await a.undo();await s('A-undo');await a.save('A2','save');await a.redo();await s('B-redo')
await a.ui('#main_button');let chooser=a.p.waitForEvent('filechooser');await a.ui('#tool_open');await (await chooser).setFiles([]);await s('cancel')
let file=await a.save('B2');await a.init();await a.open(file,'duck');await a.pick('duck');await a.keys('ArrowLeft');await s('new-edit');await a.save('B3','save')
})

