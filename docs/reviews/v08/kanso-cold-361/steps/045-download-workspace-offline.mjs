import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'完整工作區',exact:true}).click();
await page.getByRole('button',{name:'下載',exact:true}).click();
await page.waitForTimeout(1600);
console.log((await page.locator('body').innerText()).slice(-2400));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/018-offline-complete.png'});
console.log(await page.locator('button:visible').evaluateAll(es=>es.slice(-10).map(e=>({text:e.textContent,aria:e.getAttribute('aria-label')}))));

process.exit(0);
