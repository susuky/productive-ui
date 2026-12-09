import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);
console.log('beforeNavigation',page.url(),context.pages().map(p=>p.url()));await page.setViewportSize({width:1440,height:900});await page.goto('http://127.0.0.1:26985',{waitUntil:'networkidle'});await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/037-restore-C-empty.jpg',quality:85});await page.getByRole('button',{name:'設定',exact:true}).click();const dp=page.waitForEvent('download');await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();await(await dp).saveAs('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-zero-C.zip');
process.exit(0);
