import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
await page.locator('summary[aria-label="筆記操作"]').click();await page.getByRole('button',{name:'移至…',exact:true}).click();console.log(await page.locator('body').innerText());console.log(await page.getByRole('dialog').count());await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/034-work2-move-options.jpg',quality:85});
process.exit(0);
