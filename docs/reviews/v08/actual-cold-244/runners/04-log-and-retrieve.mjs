import { withProduct, capture, save } from './review-runtime.mjs';
await withProduct('atlas',async(page)=>{
 await page.getByRole('button',{name:'Continue workout',exact:true}).click();await capture(page,'04-atlas-reopened-draft');
 if(!await page.getByRole('textbox',{name:'Set 2 Total weight kg',exact:true}).count())await page.getByRole('button',{name:'New sets',exact:true}).click();
 await page.getByRole('textbox',{name:'Set 2 Total weight kg',exact:true}).fill('80');
 await page.getByRole('spinbutton',{name:'Set 2 Reps',exact:true}).fill('5');
 await page.getByRole('combobox',{name:'Set 2 RPE',exact:true}).selectOption({label:'7'});
 await page.getByRole('button',{name:'Log set 2',exact:true}).click();
 await page.getByRole('button',{name:'New sets',exact:true}).click();
 await page.getByRole('textbox',{name:'Set 3 Total weight kg',exact:true}).fill('82.5');
 await page.getByRole('spinbutton',{name:'Set 3 Reps',exact:true}).fill('5');
 await page.getByRole('combobox',{name:'Set 3 RPE',exact:true}).selectOption({label:'7'});
 await page.getByRole('button',{name:'Log set 3',exact:true}).click();await capture(page,'04-atlas-two-sets-logged');
 await page.getByRole('textbox',{name:'Set 3 Total weight kg',exact:true}).fill('80');await page.keyboard.press('Tab');
 const saveButton=page.getByRole('button',{name:'Save changes',exact:true}).first();if(await saveButton.isVisible()&&await saveButton.isEnabled())await saveButton.click();
 await page.waitForTimeout(1000);await capture(page,'04-atlas-corrected');
 await page.getByRole('button',{name:'Workout notes',exact:true}).click();await capture(page,'04-atlas-notes');
},{prefix:'04'});
await withProduct('kanso',async(page)=>{
 await capture(page,'04-kanso-reopened-revision');
 const original='今天先確認工具清點與參加者回饋，再整理下一場的安排。';const revised='今天先確認工具清點與參加者回饋，再整理下一場的報到動線。';
 const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
 await editor.getByText(original,{exact:true}).click();
 const selections=[];const record=async(action)=>selections.push(await page.evaluate(a=>({action:a,focus:document.activeElement?.getAttribute('aria-label'),selected:getSelection()?.toString(),anchorText:getSelection()?.anchorNode?.textContent,anchorOffset:getSelection()?.anchorOffset,focusOffset:getSelection()?.focusOffset}),action));
 await record('click original first paragraph');await page.keyboard.press('Control+Home');await record('Control+Home');await page.keyboard.press('Shift+End');await record('Shift+End');await save('04-kanso-keyboard-selection.json',selections);
 await editor.getByText(original,{exact:true}).click({clickCount:3});console.log(JSON.stringify({tripleClickSelection:await page.evaluate(()=>getSelection()?.toString())}));
 await page.keyboard.insertText(revised);
 const duplicates=editor.getByText(revised,{exact:true});if(await duplicates.count()>1){await duplicates.last().click({clickCount:3});await page.keyboard.press('Backspace');}
 await page.waitForTimeout(1000);await capture(page,'04-kanso-corrected-note');
 await page.keyboard.press('Control+k');await page.getByRole('combobox',{name:'搜尋與指令',exact:true}).fill('逆光');await page.waitForTimeout(500);await page.keyboard.press('Enter');
 await page.waitForTimeout(500);await capture(page,'04-kanso-search-target');
 await page.getByRole('textbox',{name:'筆記內容',exact:true}).getByText('下一場補充：報到桌先向內轉十五度。',{exact:true}).click({clickCount:3});
 console.log(JSON.stringify({longNoteEditSelection:await page.evaluate(()=>getSelection()?.toString())}));
 await page.keyboard.insertText('下一場補充：報到桌先向內轉二十度。');await page.waitForTimeout(1000);await capture(page,'04-kanso-long-note-edited');
 await page.setViewportSize({width:390,height:844});await capture(page,'04-kanso-long-note-phone');
 await page.setViewportSize({width:390,height:667});await capture(page,'04-kanso-long-note-short-phone');
},{prefix:'04'});
