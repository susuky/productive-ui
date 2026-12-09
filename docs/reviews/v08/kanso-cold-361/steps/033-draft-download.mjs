import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'快速記錄 · 草稿',exact:true}).click();
const p=page.waitForEvent('download');await page.getByRole('link',{name:'下載 original-unsaved-draft-attachment.txt',exact:true}).click();
const dl=await p;await dl.saveAs('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/original-draft-attachment.txt');
await page.keyboard.press('Escape');
console.log('draft file downloaded');

process.exit(0);
