import fs from 'node:fs';
import {withApp,capture,BASE} from './harness.mjs';
import {keyboardTrail,visibleGeometry} from './keyboard-observation.mjs';
const inputs=JSON.parse(fs.readFileSync(BASE+'/inputs.json','utf8'));
await withApp('photography',async page=>{
 await page.getByRole('link',{name:'工作室',exact:true}).click();
 await page.getByRole('button',{name:/^陳庭安 家庭日常/}).click();
 await page.getByRole('combobox',{name:'進度',exact:true}).selectOption({label:'已聯繫'});
 await page.getByRole('textbox',{name:'下次追蹤',exact:true}).fill('2026-12-09');
 await page.getByRole('textbox',{name:'拍攝安排與追蹤',exact:true}).fill('已確認偏好自然光；週三下午回覆可用時段。');
 await page.getByRole('button',{name:'儲存追蹤',exact:true}).click();
 await capture(page,'photography','11-saved-tracking');
 await page.reload({waitUntil:'networkidle'});
 await keyboardTrail(page,'photography','12-desktop-keyboard',12);
});
await withApp('photography',async page=>{
 await page.getByRole('link',{name:'工作室',exact:true}).click();
 await page.getByRole('button',{name:/^陳庭安 家庭日常/}).click();
 await capture(page,'photography','13-reopened-tracking');
 await page.setViewportSize({width:390,height:844});
 await capture(page,'photography','14-mobile-tracking',{geometry:await visibleGeometry(page)});
 await page.getByRole('textbox',{name:'拍攝安排與追蹤',exact:true}).fill('已確認偏好自然光；週三下午回覆可用時段。 客戶已回覆週末上午可行。');
 await page.getByRole('button',{name:'儲存追蹤',exact:true}).click();
 await capture(page,'photography','15-mobile-saved-tracking');
 await page.reload({waitUntil:'networkidle'});
 await capture(page,'photography','16-mobile-reloaded-tracking');
});
await withApp('stillwork',async page=>{
 await page.getByRole('button',{name:'Documents',exact:true}).click();
 await page.setViewportSize({width:390,height:844});
 await page.reload({waitUntil:'networkidle'});
 await page.getByRole('button',{name:/^冬季書展提案 — 工作稿/}).click();
 await page.getByRole('button',{name:'Edit',exact:true}).click();
 await page.getByRole('textbox',{name:'Document text',exact:true}).fill(inputs.stillwork.document.replaceAll('每場二十人','每場十八人').replace('講者與主持費十五千元','講者與主持費一萬五千元'));
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Read',exact:true}).click();
 await capture(page,'stillwork','16-mobile-saved-edit');
});
await withApp('bookshop',async page=>{
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'取書台',exact:true}).click();
 await page.getByRole('combobox',{name:'預留狀態',exact:true}).selectOption({label:'已取 1'});
 await capture(page,'bookshop','19-mobile-reopened-collected');
});
await withApp('morrow',async page=>{
 await page.goto(page.url().split('#')[0]+'#MP-1043',{waitUntil:'networkidle'});
 await page.setViewportSize({width:390,height:844});
 await page.mouse.wheel(0,720);
 await page.waitForTimeout(300);
 await capture(page,'morrow','16-mobile-total-after-scroll');
});
