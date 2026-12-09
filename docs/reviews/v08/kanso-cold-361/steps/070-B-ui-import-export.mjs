import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
await page.getByRole('button',{name:'設定',exact:true}).click();const fp=page.waitForEvent('filechooser');await page.getByRole('button',{name:'匯入檔案',exact:true}).click();const fc=await fp;await fc.setFiles('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-A-after-offline-sync.zip');await page.waitForFunction(()=>document.body.innerText.includes('23 篇'),null,{timeout:45000});await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/029-restore-B-import-result.jpg',quality:85});console.log(await page.locator('body').innerText());await page.getByRole('button',{name:'設定',exact:true}).click();const dp=page.waitForEvent('download');await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();const d=await dp;await d.saveAs('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-B-restored.zip');
process.exit(0);
