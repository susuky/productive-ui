import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const base='/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361';
const urls=context.pages().map(p=>p.url());
if(urls.some(u=>u!=='about:blank'))throw new Error('A page navigated before the offline setup: '+JSON.stringify(urls));
const timeline=[{event:'restart-pages',urls,time:Date.now()}];
await context.setOffline(true);
timeline.push({event:'offline-before-first-navigation',url:page.url(),online:await page.evaluate(()=>navigator.onLine),time:Date.now()});
const requests=[];
page.on('request',r=>requests.push({event:'request',url:r.url(),method:r.method()}));
page.on('response',r=>requests.push({event:'response',url:r.url(),status:r.status(),serviceWorker:r.fromServiceWorker()}));
page.on('requestfailed',r=>requests.push({event:'failed',url:r.url(),failure:r.failure()}));
await page.setViewportSize({width:1440,height:900});
try{
 await page.goto('http://127.0.0.1:26980/?note=0ab1f196-0b98-4a83-8cec-789971af084f',{waitUntil:'domcontentloaded',timeout:20000});
 await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
 timeline.push({event:'cold-opened',url:page.url(),online:await page.evaluate(()=>navigator.onLine),title:await page.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),time:Date.now()});
 await page.screenshot({path:base+'/screens/020-true-cold-offline.jpg',quality:85});
 fs.writeFileSync(base+'/cold-open-ui.txt',await page.locator('body').innerText());
}finally{fs.writeFileSync(base+'/cold-first-navigation.json',JSON.stringify({timeline,requests},null,2));}
console.log(timeline);

process.exit(0);
