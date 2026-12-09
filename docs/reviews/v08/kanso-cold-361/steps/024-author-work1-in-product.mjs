import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const input=JSON.parse(fs.readFileSync('/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-cold-361/authored-work/work1-input.json','utf8'));
if(new URL(page.url()).searchParams.get('note')!=='0ab1f196-0b98-4a83-8cec-789971af084f')throw new Error('Unexpected active note');
await page.getByRole('button',{name:'收合筆記清單',exact:true}).click();
await page.getByRole('textbox',{name:'筆記標題',exact:true}).fill(input.title);
const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
if((await editor.innerText()).trim())throw new Error('New note unexpectedly contains content');
await editor.click();
for(let i=0;i<input.paragraphs.length;i++){
 const text=input.paragraphs[i];
 await page.getByLabel('段落樣式',{exact:true}).selectOption(/^[一二三四五六七八]、/.test(text)?'2':'0');
 await page.keyboard.insertText(text);
 if(i<input.paragraphs.length-1)await page.keyboard.press('Enter');
}
await page.keyboard.press('Control+s');
await page.waitForTimeout(900);
const text=await editor.innerText();
console.log({url:page.url(),characters:text.length,missing:input.paragraphs.filter(t=>!text.includes(t))});
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/work1-first-save-ui.txt',text);
await page.locator('.note-workspace').evaluate(e=>e.scrollTop=0);
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/009-work1-first-save.jpg',quality:85});
await page.getByRole('button',{name:'插入',exact:true}).click();
console.log(await page.locator('body').innerText());

process.exit(0);
