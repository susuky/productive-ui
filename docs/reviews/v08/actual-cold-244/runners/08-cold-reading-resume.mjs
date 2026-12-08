import fs from 'node:fs/promises';
import path from 'node:path';
import { withProduct, capture, save, BASE } from './review-runtime.mjs';
const before=JSON.parse(await fs.readFile(path.join(BASE,'07-kanso-reading-position.json'),'utf8'));
await withProduct('kanso',async(page)=>{
 await page.waitForTimeout(1000);await capture(page,'08-kanso-cold-reading-resumed');
 const after=await page.evaluate(()=>({url:location.href,windowY:scrollY,scrollContainers:[...document.querySelectorAll('*')].filter(e=>e.scrollTop>0).map(e=>({tag:e.tagName,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight})),matchingParagraph:[...document.querySelectorAll('p')].filter(e=>e.textContent.includes('螺絲起子')).map(e=>({text:e.textContent,rect:{y:e.getBoundingClientRect().y,height:e.getBoundingClientRect().height}}))}));
 await save('08-kanso-cold-reading-position.json',{before,after});console.log(JSON.stringify({before,after}));
},{prefix:'08'});
