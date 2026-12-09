import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.locator('.history-panel').getByRole('button',{name:'關閉面板',exact:true}).click();
await page.locator('.note-list').evaluate(e=>e.scrollTop=e.scrollHeight);
await page.waitForTimeout(250);
await page.locator('[data-note-id="1833b959-9edf-4354-8726-0075c5179b47"]').click();
await page.getByRole('textbox',{name:'筆記標題',exact:true}).waitFor();
await page.waitForTimeout(350);
console.log('title',await page.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue());
console.log(await page.locator('[aria-label="筆記內容"] a,[aria-label="筆記內容"] button,[aria-label="筆記內容"] img').evaluateAll(es=>es.map(e=>({tag:e.tagName,label:e.getAttribute('aria-label'),text:e.textContent,href:e.getAttribute('href'),src:e.getAttribute('src'),download:e.getAttribute('download')}))));
console.log(await page.locator('.bn-block-content[data-content-type="image"],.bn-block-content[data-content-type="file"]').evaluateAll(es=>es.map(e=>e.outerHTML)));

process.exit(0);
