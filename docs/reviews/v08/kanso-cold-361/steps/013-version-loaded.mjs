import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

console.log(await page.locator('body').innerText());
console.log(await page.locator('select,aside,[class*=version]').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width).map(e=>({tag:e.tagName,cl:e.className,aria:e.getAttribute('aria-label'),text:e.tagName==='SELECT'?e.innerHTML:e.textContent.slice(0,150)}))));
console.log(await page.getByRole('button').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width&&e.closest('[class*=version]')).map(e=>({text:e.textContent,aria:e.getAttribute('aria-label'),title:e.getAttribute('title')}))));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/008-version-loaded.png'});

process.exit(0);
