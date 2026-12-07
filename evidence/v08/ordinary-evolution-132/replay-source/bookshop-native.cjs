return (async()=>{
 const viewport={width:390,height:480},fonts=await scale(viewport,2,'bookshop-C-native-editor');
 const edit=await middleInsert(page.locator('#editNotes'),'[Ordinary132 counter revision / 櫃台中段修訂]');
 await page.locator('#editNotes').press('Control+z');const undo=await page.locator('#editNotes').inputValue();
 await page.locator('#editNotes').press('Control+Shift+z');const redo=await page.locator('#editNotes').inputValue();
 const focus=[];
 for(let i=0;i<5;i++){await page.keyboard.press('Tab');const f=await page.evaluate(()=>({id:document.activeElement.id,text:document.activeElement.innerText,rect:document.activeElement.getBoundingClientRect().toJSON()}));focus.push(f);if(f.id==='recordSave')break;}
 assert.equal(focus.at(-1).id,'recordSave');await shot('bookshop-C-390x480-2x-native-save-focus');await page.keyboard.press('Enter');
 const mountedFonts=await scale(viewport,2,'bookshop-C-native-saved-record');
 const saved=await page.locator('.full-notes').textContent();await clearScale();await page.reload();await settle();await page.locator('#navDesk').click();await page.locator('.customer-button[data-id="r-2"]').click();const reload=await page.locator('.full-notes').textContent();
 await download(page.getByRole('button',{name:'下載預留單',exact:true}),'bookshop-C-r2-edited.txt');
 const result={fonts,mountedFonts,...edit,undo,redo,saved,reload,focus,undoExact:undo===edit.before,redoExact:redo===edit.expected,savedExact:saved===edit.expected,reloadExact:reload===edit.expected};save('bookshop-C-native-middle-edit.json',result);
 await exportNative('bookshop','bookshop-C-edited.json');const diff=diffNative(E+'/bookshop-C-original.json',E+'/bookshop-C-edited.json','bookshop-C-native-edit');
 const oldReceipt=read(E+'/bookshop-C-r2-original.txt'),newReceipt=read(E+'/bookshop-C-r2-edited.txt');save('bookshop-C-receipt-edit-comparison.json',{before:oldReceipt,after:newReceipt,expected:oldReceipt.replace(edit.before,edit.expected),exact:newReceipt===oldReceipt.replace(edit.before,edit.expected)});let raw;try{raw=sh(['diff','-u',E+'/bookshop-C-r2-original.txt',E+'/bookshop-C-r2-edited.txt'])}catch(e){raw=e.stdout};writeNew(E+'/bookshop-C-receipt-edit.rawdiff.txt',raw);
 await page.locator('#navDesk').click();await page.locator('.row-collect[data-id="r-2"]').click();save('bookshop-C-collected-state.json',await snap());await page.getByRole('button',{name:'復原',exact:true}).click();save('bookshop-C-restored-state.json',await snap());await exportNative('bookshop','bookshop-C-after-status-undo.json');const statusDiff=diffNative(E+'/bookshop-C-edited.json',E+'/bookshop-C-after-status-undo.json','bookshop-C-status-undo');
 return{offset:edit.offset,originalLength:edit.before.length,insertionExact:edit.insertionExact,undoExact:result.undoExact,redoExact:result.redoExact,savedExact:result.savedExact,reloadExact:result.reloadExact,receiptExact:newReceipt===oldReceipt.replace(edit.before,edit.expected),diffPaths:diff.map(x=>x.path),statusDiff};
})();