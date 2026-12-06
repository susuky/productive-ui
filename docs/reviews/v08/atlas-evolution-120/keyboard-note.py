await page.set_viewport_size({'width':390,'height':480})
await page.evaluate('Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getTiming().iterations)).map(a=>a.finished.catch(()=>{})))')
await measured_capture('note',390,480,'normal')
await double_text();await measured_capture('note',390,480,'2x')
note=page.get_by_role('dialog').locator('textarea');original=sessions[0]['data']['note'];assert await note.input_value()==original
index=738;insert='【120 keyboard edit: 回看中段。】';edited=original[:index]+insert+original[index:]
await note.click();await page.keyboard.press('Control+Home')
for _ in range(index):await page.keyboard.press('ArrowRight')
position=await note.evaluate('e=>({start:e.selectionStart,end:e.selectionEnd})');assert position['start']==index
await page.keyboard.insert_text(insert);assert await note.input_value()==edited
await page.keyboard.press('Control+z');undo=await note.input_value();assert undo==original
await page.keyboard.press('Control+Shift+z');redo=await note.input_value();assert redo==edited
await page.screenshot(path=str(E/'note-middle-redo-390x480-2x.png'))
await page.keyboard.press('Control+End')
end=await note.evaluate('e=>({value:e.value,selectionStart:e.selectionStart,selectionEnd:e.selectionEnd,scrollTop:e.scrollTop,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight})')
save=page.get_by_role('dialog').get_by_role('button',name='儲存',exact=True)
saveInfo=await save.evaluate('e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return {disabled:e.disabled,rect:r.toJSON(),font:s.fontSize,line:s.lineHeight,centerHitsSelf:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}}')
await page.screenshot(path=str(E/'note-end-save-390x480-2x.png'))
await save.click();await page.get_by_role('dialog').wait_for(state='hidden');await restore_text()
await page.get_by_role('button',name='當日筆記',exact=True).click();note=page.get_by_role('dialog').locator('textarea');assert await note.input_value()==edited
await page.get_by_role('dialog').get_by_role('button',name='關閉',exact=True).click();await page.reload();await page.get_by_role('button',name='當日筆記',exact=True).click();note=page.get_by_role('dialog').locator('textarea');afterReload=await note.input_value();assert afterReload==edited
await page.screenshot(path=str(E/'note-edit-saved-reloaded.png'))
await note.click();await page.keyboard.press('Control+Home')
for _ in range(index):await page.keyboard.press('ArrowRight')
await page.keyboard.down('Shift')
for _ in range(len(insert)):await page.keyboard.press('ArrowRight')
await page.keyboard.up('Shift');await page.keyboard.press('Backspace');assert await note.input_value()==original
await page.get_by_role('dialog').get_by_role('button',name='儲存',exact=True).click();await page.get_by_role('dialog').wait_for(state='hidden');await page.reload();await page.get_by_role('button',name='當日筆記',exact=True).click();note=page.get_by_role('dialog').locator('textarea');assert await note.input_value()==original
report={'original':original,'insert':insert,'edit_index':index,'native_keyboard_position':position,'edited':edited,'undo':undo,'redo':redo,'saved_reload':afterReload,'restored_original_after_save_reload':await note.input_value(),'undo_exact':undo==original,'redo_exact':redo==edited,'save_reload_exact':afterReload==edited,'restored_original_exact':await note.input_value()==original,'text_2x_end':end,'save_2x':saveInfo}
(E/'notes-keyboard-edit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
await page.get_by_role('dialog').get_by_role('button',name='關閉',exact=True).click()
print('Native keyboard edit, undo, redo, save, reload and original full-text restore passed',len(original),len(edited),saveInfo)
