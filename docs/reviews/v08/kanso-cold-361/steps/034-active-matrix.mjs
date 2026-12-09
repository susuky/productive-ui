import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

import {captureState} from '../metrics.mjs';
const base='/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361';
const result=[];
for(const mode of [{name:'active-desktop',w:1440,h:900},{name:'active-390',w:390,h:844},{name:'active-320',w:320,h:740}]){
 await page.setViewportSize({width:mode.w,height:mode.h});
 await page.locator('.note-workspace').evaluate(e=>e.scrollTop=0);
 await page.waitForTimeout(170);
 result.push({name:mode.name,...await captureState(page,mode.name,base)});
}
await page.setViewportSize({width:1440,height:900});
await page.reload({waitUntil:'networkidle'});
await page.locator('.note-workspace').evaluate(e=>e.scrollTop=0);
await page.addStyleTag({content:'html { font-size:200% !important; }'});
await page.waitForTimeout(200);
result.push({name:'active-text200-root',...await captureState(page,'active-text200-root',base)});
await page.reload({waitUntil:'networkidle'});
await page.locator('.note-workspace').evaluate(e=>e.scrollTop=0);
await page.evaluate(()=>{
 const sizes=[...document.querySelectorAll('body,body *')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);
 for(const [e,size] of sizes)if(size)e.style.setProperty('font-size',(size*2)+'px','important');
 document.documentElement.style.setProperty('font-size','16px','important');
});
await page.waitForTimeout(200);
result.push({name:'active-text200-fixed',...await captureState(page,'active-text200-fixed',base)});
await page.reload({waitUntil:'networkidle'});
fs.writeFileSync(base+'/active-matrix.json',JSON.stringify(result,null,2));
console.log(result.map(r=>({name:r.name,viewport:r.viewport,rootFont:r.rootFont,editor:r.editor,firstTextAvailableHeight:r.firstTextAvailableHeight})));

process.exit(0);
