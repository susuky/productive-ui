import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.setViewportSize({width:1440,height:900});
await page.keyboard.press('Control+k');
console.log((await page.locator('body').innerText()).slice(-1800));
console.log(await page.locator('input:visible').evaluateAll(es=>es.map(e=>({aria:e.getAttribute('aria-label'),placeholder:e.placeholder,role:e.getAttribute('role')}))));

process.exit(0);
