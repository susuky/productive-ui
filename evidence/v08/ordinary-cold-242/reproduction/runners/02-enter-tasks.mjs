import fs from 'node:fs';
import {withApp,capture,BASE} from './harness.mjs';
const inputs=JSON.parse(fs.readFileSync(BASE+'/inputs.json','utf8'));
await withApp('stillwork',async page=>{
 await page.getByRole('textbox',{name:'Subject',exact:true}).fill(inputs.stillwork.title);
 await page.getByRole('textbox',{name:'Message or call note',exact:true}).fill(inputs.stillwork.prompt);
 await page.getByRole('textbox',{name:'Name',exact:true}).fill(inputs.bookshop.name);
 await page.getByRole('textbox',{name:'Email',exact:true}).fill(inputs.bookshop.email);
 await capture(page,'stillwork','02-filled-conversation');
 await page.getByRole('button',{name:'Save conversation',exact:true}).click();
 await capture(page,'stillwork','03-saved-conversation');
 await page.getByRole('button',{name:'Documents',exact:true}).click();
 await capture(page,'stillwork','04-documents');
});
await withApp('bookshop',async page=>{
 await page.getByRole('button',{name:'查看《沿著河，慢慢走》',exact:true}).click();
 await capture(page,'bookshop','02-book-detail');
});
await withApp('photography',async page=>{
 await page.getByRole('button',{name:'家庭',exact:true}).click();
 await capture(page,'photography','02-family-works');
 await page.getByRole('button',{name:'查看作品方向：巷口的日常',exact:true}).click();
 await capture(page,'photography','03-work-detail');
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'選家庭',exact:true}).click();
 await capture(page,'photography','04-inquiry');
});
await withApp('morrow',async page=>{
 await page.getByRole('button',{name:'New print job',exact:true}).click();
 await capture(page,'morrow','02-new-job');
});
await withApp('frame',async page=>{
 await page.getByRole('button',{name:'新接一件',exact:true}).click();
 await capture(page,'frame','02-new-case');
});
