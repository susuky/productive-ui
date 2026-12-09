import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
console.log('dialog',await page.getByRole('dialog',{name:'插入檔案',exact:true}).innerText());console.log('buttons',await page.getByRole('dialog',{name:'插入檔案',exact:true}).locator('button').evaluateAll(es=>es.map(e=>({text:e.textContent,aria:e.getAttribute('aria-label'),disabled:e.disabled}))));await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/031-work2-attachment-first-failure.jpg',quality:85});
process.exit(0);
