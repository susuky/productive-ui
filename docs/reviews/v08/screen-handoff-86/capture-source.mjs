import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {captureDesign} from '../../../../skills/productive-ui/scripts/capture-design.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url));
const input=JSON.parse(await fs.readFile(path.join(dir,'inputs.json'),'utf8'));
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox']});
try {
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-3/');
 await page.getByRole('button').filter({hasText:'＋ 預留'}).first().click();
 await page.getByRole('button',{name:'預留清單，1 本',exact:true}).click();
 for(const key of ['name','contact','pickupDate','notes']) await page.locator('#reservationForm [name="'+key+'"]').fill(input.draft[key]);
 await page.locator('#customerName').focus();
 const report=await captureDesign(page,{out:path.join(dir,'source-capture'),title:'頁邊 · complete pickup draft',
   notes:'An actually operated local web screen. The complete bilingual name, contact, date, note and selected book are the input to PickupScreen.tsx. Remote Stitch operations: none.'});
 await context.close();
 const offline=await browser.newContext({viewport:{width:390,height:844},offline:true});
 const frozen=await offline.newPage();
 await frozen.goto('file://'+path.join(dir,'source-capture','screen.html'));
 const values=await frozen.locator('#reservationForm [name]').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.name,e.value])));
 const images=await frozen.locator('img').evaluateAll(es=>es.map(e=>({src:e.src.slice(0,40),loaded:e.complete&&e.naturalWidth>0})));
 await frozen.screenshot({path:path.join(dir,'source-capture','offline-screen.png'),fullPage:true});
 await fs.writeFile(path.join(dir,'source-capture','offline-check.json'),JSON.stringify({values,completeInputEqual:JSON.stringify(values)===JSON.stringify(input.draft),images,offlineBeforeFirstNavigation:true},null,2)+'\n');
 if(['name','contact','pickupDate','notes'].some(k=>values[k]!==input.draft[k]))throw new Error('Captured values differ');
 if(images.some(i=>!i.loaded))throw new Error('Captured image failed offline');
 if(report.status!=='complete')throw new Error('Capture has unresolved items: '+JSON.stringify(report));
 console.log(JSON.stringify({status:report.status,offlineValuesEqual:true,files:'source-capture',remoteOperations:[]}));
 await offline.close();
} finally {await browser.close();}
