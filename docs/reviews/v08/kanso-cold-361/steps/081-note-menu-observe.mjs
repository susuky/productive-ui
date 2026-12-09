import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
console.log(await page.locator('summary').evaluateAll(es=>es.filter(e=>e.checkVisibility()).map(e=>({text:e.innerText,title:e.title,aria:e.getAttribute('aria-label'),html:e.outerHTML}))));
process.exit(0);
