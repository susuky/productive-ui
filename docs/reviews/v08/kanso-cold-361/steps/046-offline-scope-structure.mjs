import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

console.log(await page.locator('select:visible').evaluateAll(es=>es.map(e=>({label:e.getAttribute('aria-label'),html:e.outerHTML}))));
console.log(await page.locator('button:visible').evaluateAll(es=>es.slice(-12).map(e=>({text:e.textContent,label:e.getAttribute('aria-label')}))));
console.log(await page.getByText('完整工作區',{exact:true}).evaluate(e=>e.outerHTML));

process.exit(0);
