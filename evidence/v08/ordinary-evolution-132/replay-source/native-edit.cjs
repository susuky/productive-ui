globalThis.middleInsert=async(locator,marker)=>{
 const before=await locator.inputValue();await locator.focus();await locator.press('Control+Home');let offset=0,steps=0;
 while(offset<before.length*.45){const previous=offset;await locator.press('ArrowDown');offset=await locator.evaluate(e=>e.selectionStart);steps++;if(offset===previous)break;}
 await locator.press('ArrowRight');offset=await locator.evaluate(e=>e.selectionStart);
 await page.keyboard.insertText(marker);
 const expected=before.slice(0,offset)+marker+before.slice(offset),after=await locator.inputValue();
 return{before,marker,offset,steps,expected,after,insertionExact:after===expected,interior:offset>0&&offset<before.length};
};
return (async()=>{
 const area=page.locator('#note-body'),edit=await middleInsert(area,'[Ordinary132 middle edit / 中段修訂]');
 await page.locator('#undo-edit').click();const undo=await area.inputValue();
 await page.locator('#redo-edit').click();const redo=await area.inputValue();
 await page.locator('#save-note').click();await page.reload();await settle();
 const reload=await area.inputValue();await page.locator('#open-linked-conversation').click();const direct=await page.locator('.thread-top>[data-open-linked-note]').getAttribute('data-open-linked-note');await page.locator('.thread-top>[data-open-linked-note]').click();const reopened=await area.inputValue();
 const result={...edit,undo,redo,reload,reopened,direct,undoExact:undo===edit.before,redoExact:redo===edit.expected,reloadExact:reload===edit.expected,reopenedExact:reopened===edit.expected};save('stillwork-C-native-middle-edit.json',result);
 await exportNative('notes','stillwork-C-documents-edited.json');const diff=diffNative(E+'/stillwork-C-documents-original.json',E+'/stillwork-C-documents-edited.json','stillwork-C-native-edit');
 return{offset:edit.offset,originalLength:edit.before.length,insertionExact:result.insertionExact,interior:result.interior,undoExact:result.undoExact,redoExact:result.redoExact,reloadExact:result.reloadExact,reopenedExact:result.reopenedExact,diffPaths:diff.map(x=>x.path)};
})();