const menuAction=async(action)=>{
 await p.waitForTimeout(170)
 await act('#main_button');await calm();out(action,await q('#tool_open').isVisible(),await active())
 if(!await q('#tool_open').isVisible()){await act('#main_button');await calm();out('second',await q('#tool_open').isVisible())}
}
suite(async()=>{
 await check('switch',async()=>{
 await boot(W);await open();await snap('first');await undo();await snap('blank')
 await menuAction('saveBlank');await download('#tool_save','blank.svg');await redo();await snap('backA')
 await menuAction('saveA');await download('#tool_save_as','againA.svg')
 await menuAction('openB');await choose('#tool_open','night.svg');await q('#moon').waitFor();await snap('night')
 await menuAction('saveB');await download('#tool_save','night.svg')
 await undo();await snap('undoB');await menuAction('saveRestored');await download('#tool_save','restored.svg')
 await redo();await snap('redoB');await menuAction('saveB2');await download('#tool_save_as','night2.svg')
 await menuAction('cancel');await choose('#tool_open',null);await snap('cancel',true)
 await menuAction('saveCancel');await download('#tool_save_as','cancelled.svg')
 await reopen(dir+'/cancelled.svg','moon');await shape('moon');await key('ArrowRight');await snap('continued');await save('continued')
 })
})
