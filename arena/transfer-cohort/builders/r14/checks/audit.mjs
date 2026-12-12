import {chromium} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
const browser=await chromium.launch();
try{
await Promise.all([[1366,768],[390,844],[320,568],[1024,768]].map(async([w,h])=>{
 const context=await browser.newContext({viewport:{width:w,height:h}});
 const page=await context.newPage();
 page.setDefaultTimeout(4000);
 await page.goto('file://'+process.cwd()+'/app/index.html');
 async function audit(key,axe=true){
  const report=await page.evaluate(auditInterface);
  fs.writeFileSync('checks/'+w+key+'.json',JSON.stringify(report,null,2));
  const issues=axe?(await new AxeBuilder({page}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]):[];
  console.log(w,key,JSON.stringify(report.findings?.slice(0,2)),JSON.stringify(issues),'width',await page.evaluate(()=>document.documentElement.scrollWidth));
  await page.screenshot({path:'checks/'+key+w+'.png',fullPage:true});
 }
 await audit('initial');
 await page.locator('.tile[data-piece=P02]').click();
 await page.selectOption('#shelf','S1');await audit('active');
 await page.click('#edit-note');await audit('note');await page.keyboard.press('Escape');
 for(const [key,options] of [['root',2],['text',{factor:2,includeRoot:false}]]){
  await page.evaluate(enlargeText,options);await audit(key,false);await page.evaluate(restoreText);
 }
 await context.close();
}));
}finally{await browser.close()}
