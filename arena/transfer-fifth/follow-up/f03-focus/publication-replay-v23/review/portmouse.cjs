const {run,e}=require('./run.cjs'),{enter}=require('./touch.cjs')
run('portmouse',async a=>{
 await a.open();await a.pick('ice')
 const s=async l=>{await a.settle();return a.state(l,'port')}
 const hit=async()=>{let b=await a.p.locator('#port').boundingBox();await a.point(b.x+5,b.y+9);await a.settle()}
 await hit();await s('entry');await a.keys('ArrowRight');await s('right');await a.undo();await s('undo-right');await a.redo();await s('redo-right')
 await hit();let b=await a.p.locator('#port').boundingBox()
 await a.drag(b.x+5,b.y+9,b.x+19,b.y-6);await s('drag');await a.undo();await s('undo-drag');await a.redo();await s('redo-drag')
 await hit();await a.field('selected_x','22.734');await a.keys('Enter');await s('field');await a.undo();await s('undo-field');await a.redo();await s('redo-field');await a.shot('placed')
 let file=await a.save('position')
 await a.init();await a.open(file);await a.pick('ice');await s('fresh');await hit();await a.keys('ArrowUp');await s('next');await a.save('next','save')
},[e.screens[0]])
