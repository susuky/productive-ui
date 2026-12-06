new_note(fp,'段落中插入｜游標位置確認重播');editor=fp.get_by_role('textbox',name='筆記內容',exact=True);editor.fill(prefix+suffix);fp.wait_for_timeout(800);editor.click();fp.keyboard.press('Control+End')
for _ in suffix:fp.keyboard.press('ArrowLeft')
selection_before=fp.evaluate('()=>{const s=getSelection();return {anchor:s.anchorNode?.textContent,anchorOffset:s.anchorOffset,focus:s.focusNode?.textContent,focusOffset:s.focusOffset,active:document.activeElement?.getAttribute("aria-label")}}')
retry_actual=paste_plain(fp,data['body'],'final-middle-retry')
