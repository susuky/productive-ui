import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

page.once('dialog',d=>d.accept());
await page.getByRole('button',{name:'還原此版本',exact:true}).click();
await page.waitForTimeout(600);
console.log('old-restored',(await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText()).includes('回訪安排在散場後第十四天。'));
console.log((await page.locator('body').innerText()).slice(-1800));
console.log('history-visible',await page.locator('.history-panel').isVisible());

process.exit(0);
