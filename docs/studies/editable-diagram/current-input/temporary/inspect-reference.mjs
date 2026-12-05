import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const root = 'docs/studies/editable-diagram/current-input';
await fs.mkdir(root + '/temporary', {recursive:true});
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
const report=[];
for(const [name,url] of [['c4-reference','https://c4model.com/diagrams/container'],['excalidraw-editor','https://excalidraw.com']]){
 try { const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
 await page.waitForTimeout(1600);
 await page.screenshot({path:root+'/temporary/'+name+'.png',fullPage:false});
 const data=await page.evaluate(()=>({title:document.title,images:[...document.images].map(x=>({src:x.src,alt:x.alt})),text:document.body.innerText.slice(0,1200)}));
 report.push({name,status:response?.status(),...data});
 }catch(e){report.push({name,error:e.message});}
}
await fs.writeFile(root+'/temporary/reference-observation.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
await browser.close();