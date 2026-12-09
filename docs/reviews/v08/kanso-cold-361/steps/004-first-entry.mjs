import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.setViewportSize({width:1440,height:900});
await page.goto('http://127.0.0.1:26980',{waitUntil:'networkidle'});
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/001-entry-desktop.png'});
console.log(await page.locator('body').innerText());
console.log(await page.locator('input,button').evaluateAll(es=>es.map(e=>({tag:e.tagName,text:e.textContent,label:e.getAttribute('aria-label'),type:e.getAttribute('type'),placeholder:e.getAttribute('placeholder')}))));

process.exit(0);
