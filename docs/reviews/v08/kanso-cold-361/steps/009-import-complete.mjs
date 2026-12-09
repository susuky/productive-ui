import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.locator('#workspace-import-files').setInputFiles('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-input.zip');
await page.waitForTimeout(1800);
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/005-import-result.png'});
console.log(await page.locator('body').innerText());

process.exit(0);
