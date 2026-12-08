import {withApp,capture} from './harness.mjs';
await withApp('stillwork',async page=>{
 await page.getByRole('button',{name:'Documents',exact:true}).click();
 await page.setViewportSize({width:390,height:844});
 await page.reload({waitUntil:'networkidle'});
 await page.getByRole('button',{name:/^冬季書展提案 — 工作稿/}).click();
 await page.getByLabel('Document actions',{exact:true}).click();
 await capture(page,'stillwork','17-mobile-document-actions');
});
await withApp('morrow',async page=>{
 await page.goto(page.url().split('#')[0]+'#MP-1043',{waitUntil:'networkidle'});
 await page.getByText('Price breakdown',{exact:true}).click();
 await page.mouse.move(1250,700);
 await page.mouse.wheel(0,450);
 await page.waitForTimeout(300);
 await capture(page,'morrow','17-desktop-visible-breakdown');
});
