import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

console.log(await page.locator('[data-note-id]').first().evaluate(e=>e.outerHTML));
console.log(await page.locator('*').evaluateAll(es=>es.filter(e=>e.scrollHeight>e.clientHeight+50&&e.clientHeight>0&&/auto|scroll/.test(getComputedStyle(e).overflowY)).map(e=>({tag:e.tagName,cl:e.className,sh:e.scrollHeight,ch:e.clientHeight}))));
await page.getByRole('button',{name:'版本歷史',exact:true}).click();
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/007-versions.png'});
console.log(await page.locator('[role=dialog]').innerText());
console.log(await page.locator('[role=dialog] button').evaluateAll(es=>es.map(e=>({text:e.textContent,aria:e.getAttribute('aria-label'),title:e.getAttribute('title'),class:e.className}))));

process.exit(0);
