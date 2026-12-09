import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
await page.setViewportSize({width:1440,height:900});await page.goto('http://127.0.0.1:26983',{waitUntil:'networkidle'});await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/026-restore-B-empty-desktop.jpg',quality:85});await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/027-restore-B-empty-390.jpg',quality:85});await page.setViewportSize({width:320,height:740});await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/028-restore-B-empty-320.jpg',quality:85});await page.setViewportSize({width:1440,height:900});await page.getByRole('button',{name:'設定',exact:true}).click();const dp=page.waitForEvent('download');await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();const d=await dp;await d.saveAs('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-zero-B.zip');console.log({url:page.url(),download:d.suggestedFilename(),body:await page.locator('body').innerText()});
process.exit(0);
