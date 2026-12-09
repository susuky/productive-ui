import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

console.log(await page.locator('[contenteditable],textarea,article,main').evaluateAll(es=>es.map(e=>({tag:e.tagName,role:e.getAttribute('role'),aria:e.getAttribute('aria-label'),class:e.className,editable:e.getAttribute('contenteditable'),box:e.getBoundingClientRect().toJSON()}))));
console.log(await page.getByRole('button').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width).map(e=>({text:e.textContent,aria:e.getAttribute('aria-label'),title:e.getAttribute('title')}))));

process.exit(0);
