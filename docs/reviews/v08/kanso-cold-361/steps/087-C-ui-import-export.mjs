import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
const base='/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361';await page.getByRole('button',{name:'設定',exact:true}).click();const fp=page.waitForEvent('filechooser');await page.getByRole('button',{name:'匯入檔案',exact:true}).click();await(await fp).setFiles(base+'/native-B-after-work2.zip');await page.waitForFunction(()=>document.body.innerText.includes('24 篇'),null,{timeout:45000});console.log(await page.locator('body').innerText());await page.screenshot({path:base+'/screens/038-restore-C-import-result.jpg',quality:85});await page.getByRole('button',{name:'設定',exact:true}).click();const dp=page.waitForEvent('download');await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();await(await dp).saveAs(base+'/native-C-restored.zip');
process.exit(0);
