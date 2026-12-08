import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
export const root='/home/nvidia/ping/productive-ui';
export const artifact=path.join(root,'.artifacts/actual-cold-313');
export const evidence=path.join(root,'evidence/v08/actual-cold-313');
export const docs=path.join(root,'docs/reviews/v08/actual-cold-313');
export {fs,path};
export async function connect(port=26270) {
 const browser=await chromium.connectOverCDP('http://127.0.0.1:'+port);
 const context=browser.contexts()[0];
 const pages=context.pages();
 const page=pages.find(p=>p.url().includes('127.0.0.1'))||pages[0]||await context.newPage();
 page.setDefaultTimeout(12000);
 return {browser,context,page};
}
export async function capture(page,name,fullPage=false) {
 await page.screenshot({path:path.join(evidence,name+'.png'),fullPage});
 const snap=await page.locator('body').innerText();
 fs.writeFileSync(path.join(evidence,name+'.txt'),snap);
 console.log(snap);
}
export async function details(page) {
 console.log(JSON.stringify(await page.locator('input,textarea,select,button,a').evaluateAll(es=>es.map(e=>({tag:e.tagName,type:e.getAttribute('type'),name:e.getAttribute('aria-label'),text:e.innerText?.trim().slice(0,160),placeholder:e.getAttribute('placeholder'),value:e.value}))),null,2));
}
export function note(name,data){fs.writeFileSync(path.join(evidence,name+'.json'),JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));}
