import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const p=page.locator('[aria-label="筆記內容"] .bn-inline-content').filter({hasText:'回訪安排在散場後第十四天。'});
const original=await p.innerText();const corrected=original.replace('第十四天','第七天');
await p.fill(corrected);
await page.getByRole('button',{name:'復原',exact:true}).click();
const undo=(await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText()).includes(original);
await page.getByRole('button',{name:'重做',exact:true}).click();
const redo=(await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText()).includes(corrected);
await page.keyboard.press('Control+s');
await page.getByRole('button',{name:'版本歷史',exact:true}).click();
await page.getByRole('button',{name:'建立版本快照',exact:true}).click();
await page.waitForTimeout(300);
const versions=await page.getByLabel('選擇版本',{exact:true}).locator('option').evaluateAll(es=>es.map(e=>({id:e.value,label:e.textContent})));
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/work1-versions-after-correction.json',JSON.stringify(versions,null,2));
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/work1-undo-redo.json',JSON.stringify({original,corrected,undo,redo,versions},null,2));
console.log({undo,redo,versions});
await page.getByLabel('選擇版本',{exact:true}).selectOption('cfc9d8a7-8da4-4de2-a35a-379b8b081c17');
await page.getByRole('button',{name:'差異比對',exact:true}).click();
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/012-work1-difference.jpg',quality:85});
console.log(await page.locator('.version-preview').innerText());

process.exit(0);
