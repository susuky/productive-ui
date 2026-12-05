import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const out='evidence/v08/plain-brief-photo-initial';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const results=[];
try {
 for (const route of ['ledger','contact-sheet']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5840/studies/plain-brief-photo/initial/alternatives/'+route+'.html');
  await page.screenshot({path:out+'/alternative-'+route+'-desktop.png',fullPage:true});
  await page.locator('.record').nth(1).click();
  results.push({route,viewport:'1440x1000',opened:await page.locator('.detail h2').textContent(),errors});
  await page.getByRole('button',{name:'標記已處理'}).click();
  results.push({route,action:await page.locator('.feedback button').textContent()});
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await page.screenshot({path:out+'/alternative-'+route+'-phone.png',fullPage:true});
  await page.locator('.record').first().click();
  await page.screenshot({path:out+'/alternative-'+route+'-phone-active.png',fullPage:true});
  await context.close();
 }
 await fs.writeFile(out+'/alternative-browser-results.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally {await browser.close();}
