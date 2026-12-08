import {withApp,capture} from './harness.mjs';
import {visibleGeometry} from './keyboard-observation.mjs';
await withApp('photography',async page=>{
 await page.getByRole('link',{name:'工作室',exact:true}).click();
 await page.waitForTimeout(350);
 await page.getByRole('button',{name:'收進目前草稿',exact:true}).click();
 await capture(page,'photography','10-tracked-draft');
});
await withApp('stillwork',async page=>{
 await page.getByRole('button',{name:'Documents',exact:true}).click();
 await page.setViewportSize({width:390,height:844});
 await page.reload({waitUntil:'networkidle'});
 await page.getByRole('button',{name:/^冬季書展提案 — 工作稿/}).click();
 await capture(page,'stillwork','15-mobile-open-document',{geometry:await visibleGeometry(page)});
});
await withApp('bookshop',async page=>{
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'取書台',exact:true}).click();
 await capture(page,'bookshop','18-mobile-reopened-desk',{geometry:await visibleGeometry(page)});
 await page.getByRole('button',{name:'已取1',exact:true}).click();
 await capture(page,'bookshop','19-mobile-reopened-collected');
});
await withApp('morrow',async page=>{
 await page.goto(page.url().split('#')[0]+'#MP-1043',{waitUntil:'networkidle'});
 await capture(page,'morrow','15-mobile-edit-reopened');
});
await withApp('frame',async page=>{
 await page.getByRole('button',{name:/^海邊散步 許若青/}).click();
 await capture(page,'frame','13-mobile-edit-reopened');
});
