suite(async()=>{await check('layers',async()=>{
 await boot(W);await open('night.svg','moon');await act('#sidepanel_handle');await calm();out((await read('#layerlist')).slice(0,510))
 await act('#layer_new');await calm();out(await inspect('input:visible,dialog button:visible, [id*=prompt]:visible'));await snap('addPrompt',true);await key('Control+a');await type('Cloud9');await key('Enter');await calm();await snap('added',true);await act('#sidepanel_handle');await calm();await undo();await snap('undoLayer');await redo();await snap('redoLayer');await save('layers')
})})
