import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'版本歷史',exact:true}).click();
await page.getByLabel('選擇版本',{exact:true}).selectOption('e84e3c6c-573f-478c-a096-5ffd68916e30');
await page.getByRole('button',{name:'版本內容',exact:true}).click();
await page.locator('.version-preview pre').waitFor();
console.log('corrected-history',(await page.locator('.version-preview pre').innerText()).includes('回訪安排在散場後第七天。'));
page.once('dialog',d=>d.accept());
await page.getByRole('button',{name:'還原此版本',exact:true}).click();
await page.waitForTimeout(500);
await page.keyboard.press('Control+s');
await page.reload({waitUntil:'networkidle'});
const text=await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
console.log({reloadCorrected:text.includes('回訪安排在散場後第七天。'),attachment:await page.getByRole('link',{name:'下載附件 registration-rotation.csv',exact:true}).count(),characters:text.length});
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/work1-after-restore-reload.txt',text);
await page.getByRole('button',{name:'快速記錄 · 草稿',exact:true}).click();
console.log((await page.locator('body').innerText()).slice(-1600));
console.log(await page.locator('textarea').evaluateAll(es=>es.map(e=>({aria:e.getAttribute('aria-label'),placeholder:e.placeholder,value:e.value}))));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/013-original-pending-draft.png'});

process.exit(0);
