import { withProduct, capture, save } from './review-runtime.mjs';
await withProduct('atlas',async(page)=>{
 await page.getByRole('button',{name:'Continue workout',exact:true}).click();
 await page.getByRole('button',{name:'New sets',exact:true}).click();
 await capture(page,'03-atlas-new-sets');
},{prefix:'03'});
await withProduct('kanso',async(page)=>{
 await capture(page,'03-kanso-created-note-cold-reopened');
 await page.getByRole('checkbox',{name:'清點延長線與插座',exact:true}).check();
 const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
 await editor.click();await page.keyboard.press('Control+Home');await page.keyboard.press('Shift+End');
 await page.keyboard.insertText('今天先確認工具清點與參加者回饋，再整理下一場的報到動線。');
 await page.waitForTimeout(1000);await capture(page,'03-kanso-revised-checklist');
 await page.keyboard.press('Control+k');await page.waitForTimeout(250);await capture(page,'03-kanso-keyboard-search');
 const focus=await page.evaluate(()=>({tag:document.activeElement?.tagName,role:document.activeElement?.getAttribute('role'),label:document.activeElement?.getAttribute('aria-label'),placeholder:document.activeElement?.getAttribute('placeholder')}));
 console.log(JSON.stringify({searchFocus:focus}));
 if(focus.tag==='INPUT'){await page.keyboard.insertText('逆光');await page.waitForTimeout(650);await capture(page,'03-kanso-search-results');}
},{prefix:'03'});
