import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'版本歷史',exact:true}).click();
await page.getByLabel('選擇版本',{exact:true}).selectOption('e84e3c6c-573f-478c-a096-5ffd68916e30');
await page.getByRole('button',{name:'版本內容',exact:true}).click();
await page.locator('.version-preview pre').waitFor();
const c=await context.newCDPSession(page);const s=await c.send('Page.captureScreenshot',{format:'jpeg',quality:85,fromSurface:true,captureBeyondViewport:false});
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/native200-version.jpg',Buffer.from(s.data,'base64'));
console.log({versionTextChars:(await page.locator('.version-preview pre').innerText()).length,viewport:await page.evaluate(()=>({w:innerWidth,h:innerHeight,dpr:devicePixelRatio}))});
await page.locator('.history-panel').getByRole('button',{name:'關閉面板',exact:true}).click();

process.exit(0);
