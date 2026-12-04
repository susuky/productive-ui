import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import {mkdir,writeFile,cp} from 'node:fs/promises';
const out='/tmp/productive-ui-v08-novice/repair-cafe-continued/evidence';
const copy='/home/nvidia/ping/productive-ui/.artifacts/v08/novice-continued';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const report=[];
try {const page=await browser.newPage({viewport:{width:1280,height:1000}});
for(const [name,url] of [['reference-calendar-views','https://support.apple.com/guide/iphone/change-how-you-view-events-iphfd1054569/ios'],['reference-calendar-day','https://support.apple.com/guide/iphone/create-and-edit-events-iph3d110f84/ios']]){
 try {const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});await page.locator('h1').first().waitFor({timeout:10000});
 const images=await page.locator('img').evaluateAll(els=>els.filter(x=>/calendar.*view/i.test(x.alt)).map(x=>({alt:x.alt,src:x.currentSrc})));
 await page.screenshot({path:out+'/'+name+'-page.png'});
 const img=page.locator('img').filter({visible:true});
 const candidates=page.locator('img[alt*="calendar in"],img[alt*="Calendar in"]');
 if(await candidates.count()){await candidates.first().scrollIntoViewIfNeeded();await candidates.first().screenshot({path:out+'/'+name+'-screen.png'});await cp(out+'/'+name+'-screen.png',copy+'/'+name+'-screen.png');}
 report.push({url,status:response.status(),title:await page.title(),images,body:(await page.locator('body').innerText()).slice(0,1800),screenshot:'evidence/'+name+'-page.png'});
 }catch(e){report.push({url,error:e.message});}
}
}finally{await browser.close();}
await writeFile(out+'/reference-observations.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));