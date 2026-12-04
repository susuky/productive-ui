import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
const root='docs/studies/current-input/new-product/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const page=await browser.newPage();
const result=[];
for(const route of ['a','b']){
 for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  await page.setViewportSize(vp);
  await page.goto('http://127.0.0.1:5840/studies/current-input/new-product/explorations/?route='+route);
  await page.screenshot({path:root+'evidence/route-'+route+'-'+vp.width+'.png'});
  result.push({route,viewport:vp,overflow:await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)});
 }
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://127.0.0.1:5840/studies/current-input/new-product/explorations/?route='+route);
 await page.locator('.note').nth(1).click();
 const selected=await page.locator('.featured h2').innerText();
 await page.getByRole('button',{name:'＋ 記一杯',exact:true}).click();
 await page.locator('#draft input').fill('測試咖啡');
 await page.getByRole('button',{name:'儲存筆記',exact:true}).click();
 result.push({route,selection:selected,firstAction:await page.locator('#draft').innerText()});
}
await writeFile(root+'evidence/explorations.json',JSON.stringify(result,null,2));
await browser.close();
console.log(JSON.stringify(result));
