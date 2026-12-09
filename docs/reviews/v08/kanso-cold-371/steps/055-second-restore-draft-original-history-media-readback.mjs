
const samples=[];
for(const [title,name,expected] of [[state.taskTwoTitle,'reading-host-cues.csv',state.taskTwoAttachment],[state.taskOneTitle,'repair-opening-handoff.csv',state.taskOneAttachment]]){
 const n=state.finalValues.notes.find(n=>n.title===title);await state.openNote(n.id);
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'下載附件 '+name,exact:true}).click()]);
 const dest=path.join(state.ev,'downloads/after-second-restore-'+name);await d.saveAs(dest);
 samples.push({title,name,path:dest,bytesExact:fs.readFileSync(dest).equals(fs.readFileSync(expected))});
}
await page.getByRole('button',{name:/^快速記錄/}).click();
const draft=page.getByRole('dialog',{name:'快速記錄'});
const draftText=await draft.getByRole('textbox',{name:'快速記錄內容'}).inputValue();
const [dd]=await Promise.all([page.waitForEvent('download'),draft.getByRole('link',{name:'下載 original-unsaved-draft-attachment.txt',exact:true}).click()]);
const draftFile=path.join(state.ev,'downloads/after-second-restore-original-unsaved-draft-attachment.txt');await dd.saveAs(draftFile);
await shot('055-final-draft-continuity');
await draft.getByRole('button',{name:'關閉',exact:true}).click();
await state.openNote('1833b959-9edf-4354-8726-0075c5179b47');
const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'下載附件 workshop-layout.png',exact:true}).click()]);
const imageFile=path.join(state.ev,'downloads/after-second-restore-workshop-layout.png');await d.saveAs(imageFile);
await page.getByRole('textbox',{name:'筆記內容',exact:true}).click();await page.keyboard.press('Control+Home');
await shot('055-final-original-note-and-image');
await page.getByRole('button',{name:'版本歷史',exact:true}).click();
const select=page.getByRole('combobox',{name:'選擇版本'});
const options=await select.locator('option').evaluateAll(es=>es.map(e=>({value:e.value,text:e.textContent})).filter(x=>x.value));
await select.selectOption(options[options.length-1].value);
await sleep(200);
const history=await page.getByRole('region',{name:'版本內容',exact:true}).innerText();
await shot('055-final-original-history');
await page.getByRole('button',{name:'關閉面板',exact:true}).click();
const result={samples,draftText,draftExact:draftText===state.extendedDraft,draftFile,imageFile,historyVersion:options[options.length-1],history};
fs.writeFileSync(path.join(state.ev,'final-ui-readbacks.json'),JSON.stringify(result,null,2));
return {samples,draftExact:result.draftExact,draftFile,imageFile,historyVersion:result.historyVersion,historyCharacters:history.length};
