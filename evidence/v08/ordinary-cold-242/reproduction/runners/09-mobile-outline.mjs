import {withApp,capture} from './harness.mjs';
await withApp('stillwork',async page=>{
 await page.getByRole('button',{name:'Documents',exact:true}).click();
 await page.setViewportSize({width:390,height:844});
 await page.reload({waitUntil:'networkidle'});
 await page.getByRole('button',{name:/^冬季書展提案 — 工作稿/}).click();
 await page.getByLabel('Document actions',{exact:true}).click();
 await page.getByText('Outline',{exact:true}).click();
 await capture(page,'stillwork','18-mobile-outline');
 await page.getByRole('button',{name:'預算',exact:true}).click();
 await page.waitForTimeout(300);
 await capture(page,'stillwork','19-mobile-outline-jump');
});
