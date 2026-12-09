import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'所有筆記',exact:true}).click();
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/006-notes-list.png'});
console.log(await page.locator('body').innerText());
console.log(await page.locator('[data-note-id],[role=option]').evaluateAll(es=>es.slice(0,50).map(e=>({tag:e.tagName,attrs:[...e.attributes].map(a=>[a.name,a.value]),text:e.textContent}))));

process.exit(0);
