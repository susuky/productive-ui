import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const draft=await page.getByRole('textbox',{name:'快速記錄內容',exact:true}).inputValue();
const source=JSON.parse(fs.readFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-input-workspace.json','utf8'));
console.log('draftExact',draft===source.captureDrafts[0].data.text);
console.log(await page.locator('a,button').evaluateAll(es=>es.filter(e=>e.textContent?.includes('original-unsaved')||e.getAttribute('aria-label')?.includes('original-unsaved')).map(e=>({tag:e.tagName,text:e.textContent,label:e.getAttribute('aria-label'),href:e.getAttribute('href')}))));
await page.keyboard.press('Escape');
await page.locator('.note-workspace').evaluate(e=>e.scrollTop=0);
await page.setViewportSize({width:1440,height:900});
await page.getByRole('textbox',{name:'筆記標題',exact:true}).press('Tab');
console.log('activeAfterTab',await page.evaluate(()=>({tag:document.activeElement.tagName,aria:document.activeElement.getAttribute('aria-label'),text:document.activeElement.textContent.slice(0,70)})));

process.exit(0);
