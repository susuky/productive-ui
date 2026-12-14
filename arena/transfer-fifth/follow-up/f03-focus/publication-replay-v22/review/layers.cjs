suite(async()=>{await check('layers',async()=>{
 await boot(W);await open('night.svg','moon');await act('#sidepanel_handle');await calm();await snap('panel')
 await act('#layer_new');await calm();await snap('added',true);await act('#sidepanel_handle');await calm();await undo();await snap('undoLayer');await redo();await snap('redoLayer')
 let f=await save('layers');await reopen(f,'moon');await snap('fresh')
})})
