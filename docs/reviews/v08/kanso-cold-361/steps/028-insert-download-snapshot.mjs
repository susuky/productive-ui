import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

await page.getByRole('button',{name:'插入',exact:true}).last().click();
const attachment=page.getByRole('link',{name:'下載附件 registration-rotation.csv',exact:true});
await attachment.waitFor();
const promise=page.waitForEvent('download');await attachment.click();const dl=await promise;
await dl.saveAs('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/work1-downloaded-original.csv');
await page.keyboard.press('Control+s');
await page.getByRole('button',{name:'版本歷史',exact:true}).click();
await page.getByRole('button',{name:'建立版本快照',exact:true}).click();
await page.waitForTimeout(350);
const versions=await page.getByLabel('選擇版本',{exact:true}).locator('option').evaluateAll(es=>es.map(e=>({id:e.value,label:e.textContent})));
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/work1-versions-before-correction.json',JSON.stringify(versions,null,2));
console.log({versions,download:dl.suggestedFilename(),bytes:fs.readFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/work1-downloaded-original.csv').equals(fs.readFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/registration-rotation.csv'))});
await page.locator('.history-panel').getByRole('button',{name:'關閉面板',exact:true}).click();

process.exit(0);
