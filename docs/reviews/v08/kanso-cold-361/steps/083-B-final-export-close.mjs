import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
await page.getByRole('dialog').getByRole('button',{name:'閱讀與方法',exact:true}).click();await page.waitForTimeout(450);await page.keyboard.press('Control+s');const header=await page.getByRole('button',{name:/已開啟的筆記，1 篇/}).getAttribute('aria-label');await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/035-work2-organized.jpg',quality:85});await page.getByRole('button',{name:'設定',exact:true}).click();const dp=page.waitForEvent('download');await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();const d=await dp;await d.saveAs('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-B-after-work2.zip');console.log({header,download:d.suggestedFilename()});const c=await context.newCDPSession(page);await c.send('Browser.close');
process.exit(0);
