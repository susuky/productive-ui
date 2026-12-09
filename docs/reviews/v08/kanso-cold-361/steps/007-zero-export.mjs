import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'設定',exact:true}).click();
const downloadPromise=page.waitForEvent('download');
await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();
const dl=await downloadPromise; await dl.saveAs('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-zero-A.zip');
console.log({file:dl.suggestedFilename(),saved:'native-zero-A.zip'});

process.exit(0);
