suite(async()=>{
 await check('docs',async()=>{
 await boot(W);await snap('blank');await open();await snap('first');await undo();await snap('undoFirst');await save('blankBack','save');await redo();await snap('redoFirst');await save('firstBack')
 await shape('barge');await key('ArrowRight');await snap('editedA')
 await p.mouse.click(620,357);await calm();await open('night.svg','moon');await snap('night',true);await save('night','save');await undo();await snap('back',true);await save('back','save');await redo();await snap('again',true);await save('again');await snap('beforeCancel')
 await p.mouse.click(620,357);await calm();await open(null,null);await snap('cancel');await p.mouse.click(620,357);let file=await save('cancelled')
 await reopen(file,'moon');await snap('fresh');await shape('moon');await key('ArrowRight');await snap('newChange');await save('newChange','save')
 })
 await check('secondOpen',async()=>{
 await boot(W);await open();await p.mouse.click(620,357);await calm();await open('night.svg','moon');await snap('second');await undo();await snap('backA');await redo();await snap('againB');await p.mouse.click(620,357);await calm();await open(null,null);await snap('cancelB');await p.mouse.click(620,357);await save('afterCancelB')
 })
})
