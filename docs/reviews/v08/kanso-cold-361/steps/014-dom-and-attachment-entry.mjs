import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

console.log(await page.locator('.version-preview').evaluate(e=>e.outerHTML.slice(0,2200)));
console.log(await page.locator('.history-panel button').evaluateAll(es=>es.map(e=>({text:e.textContent,label:e.getAttribute('aria-label')}))));
console.log(await page.locator('[aria-label="筆記內容"] .bn-block-outer').first().evaluate(e=>e.outerHTML.slice(0,1800)));
await page.locator('.history-panel').getByRole('button',{name:'關閉',exact:true}).click();
await page.locator('.note-list').evaluate(e=>e.scrollTop=e.scrollHeight);
await page.locator('[data-note-id="1833b959-9edf-4354-8726-0075c5179b47"]').click();
await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
console.log(await page.locator('a[href],button[aria-label]').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width).map(e=>({tag:e.tagName,label:e.getAttribute('aria-label'),text:e.textContent.slice(0,100),href:e.getAttribute('href'),download:e.getAttribute('download')}))));

process.exit(0);
