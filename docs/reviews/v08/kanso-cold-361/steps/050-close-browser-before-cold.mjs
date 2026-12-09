import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const c=await context.newCDPSession(page);
console.log('closingBrowser',await page.evaluate(()=>({url:location.href,online:navigator.onLine})));
await c.send('Browser.close');

process.exit(0);
