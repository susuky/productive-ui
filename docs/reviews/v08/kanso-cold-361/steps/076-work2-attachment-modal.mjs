import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
await page.getByRole('textbox',{name:'筆記內容',exact:true}).click();await page.keyboard.press('Control+End');await page.keyboard.press('Enter');await page.getByRole('button',{name:'插入',exact:true}).first().click();await page.getByText('檔案',{exact:true}).last().click();await page.getByRole('button',{name:'選擇媒體檔案',exact:true}).count().then(console.log);console.log(await page.locator('body').innerText());
process.exit(0);
