const {run,e}=require('./run.cjs')
run('doc4',async a=>{
let s=async label=>{await a.settle();return a.state(label)}
await s('blank');await a.open();await s('A');await a.undo();await s('blank-undo');await a.save('blank','save');await a.redo();await s('A-redo');await a.save('A1')
await a.pick('ice');await a.open('Bay 81.svg','duck');await s('B');await a.pick('duck');await a.save('B','save');await a.undo();await s('A-undo');await a.save('A2','save');await a.redo();await s('B-redo')
await a.pick('duck');await a.ui('#main_button');let chooser=a.p.waitForEvent('filechooser');await a.ui('#tool_open');await (await chooser).setFiles([]);await s('cancel');await a.pick('duck')
let file=await a.save('B2');await a.init();await a.open(file,'duck');await a.pick('duck');await a.keys('ArrowLeft');await s('new-edit');await a.save('B3','save')
},[e.screens[0]])

