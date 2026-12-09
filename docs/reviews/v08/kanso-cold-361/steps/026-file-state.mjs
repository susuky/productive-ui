import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

console.log((await page.locator('body').innerText()).slice(-3000));
console.log(await page.locator('input,button').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width).map(e=>({tag:e.tagName,text:e.textContent,label:e.getAttribute('aria-label'),type:e.getAttribute('type')})).slice(-30)));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/010-work1-file-insertion-first.png'});

process.exit(0);
