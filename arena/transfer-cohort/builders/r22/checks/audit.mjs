import { chromium } from 'playwright';
import { auditInterface } from '../guide/scripts/audit-interface.mjs';
import { enlargeText,restoreText } from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const browser=await chromium.launch();
const page=await (await browser.newContext()).newPage();
page.setDefaultTimeout(3500);
page.on('pageerror',e=>console.error(e));
const run=async (name,axe=true)=>{
 const result=await page.evaluate(auditInterface);
 const widths=await page.evaluate(()=>[innerWidth,document.body.scrollWidth,...Array.from(document.querySelectorAll('select,input,.tile,.toolbar,.identity')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth])]);
 const violations=axe?(await new AxeBuilder({page}).analyze()).violations:[];
 console.log(name,widths,JSON.stringify(result.findings)?.slice(0,500),violations.map(x=>[x.id,x.nodes[0].target]));
 fs.writeFileSync('checks/'+name+'-audit.json',JSON.stringify({result,violations,widths},null,2));
 await page.screenshot({path:'checks/'+name+'.png',fullPage:true});
};
try{
for(const [width,height] of [[1360,830],[390,760],[320,568],[1024,728]]){
 await page.setViewportSize({width,height});
 await page.goto('file://'+process.cwd()+'/app/index.html');
 await run('cold'+width);
 await page.locator('[data-id=P02]').click();
 await page.selectOption('#destination','S1');await page.locator('#move').click();
 await run('active'+width,width===320);
 if(width===320||width===1360){
   for(const opt of [2,{factor:2,includeRoot:false}]){
     await page.evaluate(enlargeText,opt);await run('big'+width+'-'+(opt===2?'root':'fixed'),false);await page.evaluate(restoreText);
   }
   await page.click('#edit');await run('note'+width);await page.keyboard.press('Escape');
 }
}
}finally{await browser.close()}
