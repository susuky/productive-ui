import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'設定',exact:true}).click();
await page.getByRole('button',{name:'匯入檔案',exact:true}).click();
console.log(await page.locator('body').innerText());
console.log(await page.locator('input').evaluateAll(es=>es.map(e=>({type:e.type,accept:e.accept,multiple:e.multiple,outer:e.outerHTML}))));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/004-import-entry.png'});

process.exit(0);
