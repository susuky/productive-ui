import { withProduct, capture, save } from './review-runtime.mjs';
await withProduct('atlas',async(page)=>{
 try {
  await page.getByRole('button',{name:'Continue workout',exact:true}).click();await page.waitForTimeout(800);await capture(page,'05-atlas-cold-correction');
  console.log(JSON.stringify({coldSet2:await page.getByRole('textbox',{name:'Set 2 Total weight kg',exact:true}).inputValue(),coldSet3:await page.getByRole('textbox',{name:'Set 3 Total weight kg',exact:true}).inputValue()}));
  await page.getByRole('button',{name:'Workout notes',exact:true}).click();await capture(page,'05-atlas-notes-open');
 }catch(e){await capture(page,'05-atlas-error');throw e;}
},{prefix:'05'});
await withProduct('kanso',async(page)=>{
 try {
  await capture(page,'05-kanso-reopened-revision');
  const original='今天先確認工具清點與參加者回饋，再整理下一場的安排。';const revised='今天先確認工具清點與參加者回饋，再整理下一場的報到動線。';
  const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
  await editor.getByText(original,{exact:true}).click();
  const selections=[];const record=async(action)=>selections.push(await page.evaluate(a=>({action:a,focus:document.activeElement?.getAttribute('aria-label'),selected:getSelection()?.toString(),anchorText:getSelection()?.anchorNode?.textContent,anchorOffset:getSelection()?.anchorOffset,focusOffset:getSelection()?.focusOffset}),action));
  await record('click original first paragraph');await page.keyboard.press('Control+Home');await record('Control+Home');await page.keyboard.press('Shift+End');await record('Shift+End');await save('05-kanso-keyboard-selection.json',selections);
  await editor.getByText(original,{exact:true}).click({clickCount:3});const selected=await page.evaluate(()=>getSelection()?.toString());console.log(JSON.stringify({tripleClickSelection:selected}));if(selected.trim()!==original)throw new Error('Observed triple-click selection differs from first paragraph');
  await page.keyboard.insertText(revised);
  const duplicates=editor.getByText(revised,{exact:true});if(await duplicates.count()>1){await duplicates.last().click({clickCount:3});await page.keyboard.press('Backspace');}
  await page.waitForTimeout(1000);await capture(page,'05-kanso-corrected-note');
  await page.keyboard.press('Control+k');await page.getByRole('combobox',{name:'搜尋與指令',exact:true}).fill('逆光');await page.waitForTimeout(500);await page.keyboard.press('Enter');
  await page.waitForTimeout(500);await capture(page,'05-kanso-search-target');
  const opening='下一場補充：報到桌先向內轉十五度。';await page.getByRole('textbox',{name:'筆記內容',exact:true}).getByText(opening,{exact:true}).click({clickCount:3});
  const longSelected=await page.evaluate(()=>getSelection()?.toString());console.log(JSON.stringify({longNoteEditSelection:longSelected}));if(longSelected.trim()!==opening)throw new Error('Observed triple-click selection differs from opening paragraph');
  await page.keyboard.insertText('下一場補充：報到桌先向內轉二十度。');await page.waitForTimeout(1000);await capture(page,'05-kanso-long-note-edited');
  await page.setViewportSize({width:390,height:844});await capture(page,'05-kanso-long-note-phone');
  await page.setViewportSize({width:390,height:667});await capture(page,'05-kanso-long-note-short-phone');
 }catch(e){await capture(page,'05-kanso-error');throw e;}
},{prefix:'05'});
