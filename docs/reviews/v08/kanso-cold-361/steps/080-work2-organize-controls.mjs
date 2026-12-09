import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
await page.locator('.note-workspace').evaluate(e=>e.scrollTop=0);console.log(await page.getByRole('button').evaluateAll(es=>es.filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>0).map(e=>({name:e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText,text:e.innerText})).filter(x=>x.name)));await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/033-work2-reading-top.jpg',quality:85});
process.exit(0);
