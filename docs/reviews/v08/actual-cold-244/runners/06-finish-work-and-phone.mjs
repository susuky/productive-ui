import { withProduct, capture, save } from './review-runtime.mjs';
await withProduct('atlas',async(page)=>{
 try {
  await page.getByRole('button',{name:'Continue workout',exact:true}).click();await page.waitForTimeout(500);
  await page.getByRole('button',{name:'Workout notes',exact:true}).click();
  const notes=page.getByRole('textbox',{name:'Workout notes',exact:true});await notes.click();await notes.press('Control+End');await notes.press('Enter');await page.keyboard.insertText('睡眠正常，最後一組動作穩定。');
  await page.getByRole('dialog',{name:'Workout notes',exact:true}).getByRole('button',{name:'Save',exact:true}).click();await page.waitForTimeout(800);await capture(page,'06-atlas-notes-saved');
  if(await page.getByRole('dialog',{name:'Workout notes',exact:true}).isVisible())await page.getByRole('dialog',{name:'Workout notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
  await page.getByText('View 6 previous sets',{exact:false}).click();await capture(page,'06-atlas-previous-sets');
  await page.getByText('View 6 previous sets',{exact:false}).click();
  await page.setViewportSize({width:390,height:844});await page.keyboard.press('Control+Home');await capture(page,'06-atlas-recording-phone');
  await page.getByRole('textbox',{name:'Set 2 Total weight kg',exact:true}).click();const focus=[];
  for(let i=0;i<3;i++){await page.keyboard.press('Tab');focus.push(await page.evaluate(()=>({tag:document.activeElement?.tagName,label:document.activeElement?.getAttribute('aria-label'),text:document.activeElement?.textContent})));if(i===1)await capture(page,'06-atlas-keyboard-rpe');}
  await save('06-atlas-keyboard-focus.json',focus);
  await page.setViewportSize({width:390,height:667});await capture(page,'06-atlas-recording-short-phone');
  await page.getByRole('button',{name:'Finish workout',exact:true}).click();await page.waitForTimeout(800);await capture(page,'06-atlas-finish-workout');
 }catch(e){await capture(page,'06-atlas-error');throw e;}
},{prefix:'06'});
await withProduct('kanso',async(page)=>{
 try {
  const original='今天先確認工具清點與參加者回饋，再整理下一場的安排。';const revised='今天先確認工具清點與參加者回饋，再整理下一場的報到動線。';
  const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
  await editor.getByText(original,{exact:true}).click();await page.waitForTimeout(150);await page.keyboard.press('Control+Home');await page.keyboard.press('Shift+End');
  console.log(JSON.stringify({firstParagraphSelection:await page.evaluate(()=>getSelection()?.toString())}));await page.keyboard.insertText(revised);
  const duplicates=editor.getByText(revised,{exact:true});if(await duplicates.count()>1){await duplicates.last().click();await page.waitForTimeout(150);await page.keyboard.press('Home');await page.keyboard.press('Shift+End');console.log(JSON.stringify({duplicateSelection:await page.evaluate(()=>getSelection()?.toString())}));await page.keyboard.press('Backspace');}
  await page.waitForTimeout(1000);await capture(page,'06-kanso-corrected-note');
  await page.keyboard.press('Control+k');await page.getByRole('combobox',{name:'搜尋與指令',exact:true}).fill('逆光');await page.waitForTimeout(500);await page.keyboard.press('Enter');
  await page.waitForTimeout(500);await capture(page,'06-kanso-search-target');
  const opening='下一場補充：報到桌先向內轉十五度。';await page.getByRole('textbox',{name:'筆記內容',exact:true}).getByText(opening,{exact:true}).click();await page.waitForTimeout(150);await page.keyboard.press('Control+Home');await page.keyboard.press('Shift+End');
  console.log(JSON.stringify({longNoteEditSelection:await page.evaluate(()=>getSelection()?.toString())}));
  await page.keyboard.insertText('下一場補充：報到桌先向內轉二十度。');await page.waitForTimeout(1000);await capture(page,'06-kanso-long-note-edited');
  await page.setViewportSize({width:390,height:844});await capture(page,'06-kanso-long-note-phone');
  await page.setViewportSize({width:390,height:667});await capture(page,'06-kanso-long-note-short-phone');
 }catch(e){await capture(page,'06-kanso-error');throw e;}
},{prefix:'06'});
