import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByLabel('選擇媒體檔案',{exact:true}).setInputFiles('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/registration-rotation.csv');
await page.waitForTimeout(500);
console.log((await page.locator('body').innerText()).slice(0,1600));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/011-file-selected.png'});

process.exit(0);
