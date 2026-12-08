import { withProduct, capture, save } from './review-runtime.mjs';
await withProduct('atlas',async(page)=>{
 await page.getByRole('button',{name:'Continue workout',exact:true}).click();
 await page.waitForTimeout(500);await capture(page,'02-atlas-continue');
},{prefix:'02'});
await withProduct('kanso',async(page)=>{
 await page.getByRole('button',{name:'新增筆記',exact:true}).click();
 await page.waitForTimeout(400);await capture(page,'02-kanso-new-note');
 await page.getByRole('textbox',{name:'筆記標題',exact:true}).fill('十二月工作坊｜收尾清單');
 const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
 await editor.click();await page.keyboard.insertText('今天先確認工具清點與參加者回饋，再整理下一場的安排。');
 await page.keyboard.press('Enter');await page.getByRole('button',{name:'待辦清單',exact:true}).click();
 await page.keyboard.insertText('清點延長線與插座');await page.keyboard.press('Enter');await page.keyboard.insertText('寄出保養小卡');
 await page.waitForTimeout(1200);await capture(page,'02-kanso-checklist-created');
 await save('02-kanso-created-note-url.txt',page.url());
},{prefix:'02'});
