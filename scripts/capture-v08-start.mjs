import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const out='docs/arena/v08/starting-point';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
const observations=[];
try {
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:640}]]) {
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:5840/arena/v08/starting-point/');
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:out+'/entry-'+name+'.png'});
  observations.push({name,viewport,entryScreenshot:'entry-'+name+'.png',records:await page.locator('.record').count()});
  await context.close();
 }
 await fs.writeFile(out+'/observations.json',JSON.stringify({source:'arena/tasks/queue/index.html',observedAt:new Date().toISOString(),observations},null,2));
 console.log(JSON.stringify(observations));
} finally {await browser.close();}
