import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

if(await page.locator('.history-panel').isVisible())await page.locator('.history-panel').getByRole('button',{name:'關閉面板',exact:true}).click();
await page.getByRole('button',{name:'新增筆記',exact:true}).first().click();
await page.getByRole('textbox',{name:'筆記標題',exact:true}).waitFor();
console.log('new',page.url(),await page.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText());
console.log(await page.locator('body').innerText());

process.exit(0);
