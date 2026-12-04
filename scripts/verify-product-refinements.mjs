import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium, expect} from 'playwright/test';
import {measureWorkspace} from '../skills/productive-ui/scripts/measure-workspace.mjs';
import {auditInterface} from '../skills/productive-ui/scripts/audit-interface.mjs';
const root=process.cwd(), out=resolve(root,'docs/cases/products');
const browser=await chromium.launch({channel:'chrome',headless:true});
const sizes=[['desktop',1440,1000],['phone',390,844],['narrow',320,568]];
const ports={atlas:[39871,39872],kanso:[39873,39874],markword:[39875,39876]};
const chosen=process.argv[2]||'all';
const results={};
async function settled(page){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(350);}
async function shot(page,product,phase,name){await settled(page);await page.screenshot({path:resolve(out,product,'v07',phase+'-'+name+'.png'),animations:'disabled'});}
try{
for(const product of Object.keys(ports).filter(x=>chosen==='all'||x===chosen)){
 const report={captureDate:'2026-12-04',source:'Actual isolated application builds',views:[],pageErrors:[]};results[product]=report;
 for(const [index,phase] of ['before','after'].entries()){
  const base='http://127.0.0.1:'+ports[product][index];
  for(const [name,width,height] of sizes){
   const context=await browser.newContext({viewport:{width,height},locale:'zh-TW',timezoneId:'Asia/Taipei',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
   const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>report.pageErrors.push({phase,name,error:error.message}));
   await page.clock.setFixedTime(new Date('2026-12-04T12:00:00Z'));
   if(product==='atlas'){
    await page.goto(base);await page.getByLabel('帳號',{exact:true}).fill('Alex');await page.getByLabel('密碼',{exact:true}).fill('atlas-v07-isolated-fixture');await page.getByRole('button',{name:'登入',exact:true}).click();
    await page.getByRole('heading',{name:'今日',exact:true}).waitFor();await page.getByRole('button',{name:'已同步',exact:true}).first().waitFor({timeout:60000});
    await page.goto(base+'/#/body/night?metric=hrv&days=28&date=2026-12-04&selected=2026-11-16');
    await expect(page.locator('.daily-detail-reading time')).toHaveAttribute('datetime','2026-11-16');await expect(page.locator('.daily-detail-reading strong')).toContainText('70.9');
   }else if(product==='kanso'){
    await page.goto(base+'/?note=reading-database');await expect(page.locator('.document-title').last()).toHaveValue('閱讀清單');await page.locator('.database-editor').waitFor();
    await expect(page.locator('.database-editor')).toContainText('Attention Is All You Need');
   }else{
    await context.addInitScript(()=>{localStorage.setItem('markword.preference.locale','"zh-TW"');localStorage.setItem('markword.preference.active-document','"current"');localStorage.setItem('markword.preference.documents-open','false');});
    await page.goto(base+'/?document=current');await expect(page.locator('.markdown-body h1')).toHaveText('產品決策筆記');
   }
   await settled(page);await shot(page,product,phase,name);
   const selectors=product==='atlas'?{workspace:'.daily-detail-chart',text:'.daily-detail-reading strong'}:product==='kanso'?{workspace:'.kind-database .editor-region',records:width>760?'.database-table tbody tr':'.db-mobile-records > button',text:'.document-title'}:{workspace:'.preview-scroll',records:'.markdown-body > *',text:'.markdown-body p'};
   const meter=await page.evaluate(measureWorkspace,selectors);
   const audit=await page.evaluate(auditInterface,{root:product==='atlas'?'.daily-health-detail':product==='kanso'?'.kind-database':'.app-shell',minTextPx:12,targetPx:24});
   const geometry=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
   assert.ok(geometry.scrollWidth<=width+1,product+' overflow '+JSON.stringify(geometry));
   const view={phase,name,width,height,meter,audit,geometry};
   if(product==='atlas')view.plot=await page.locator('.daily-trend-plot').boundingBox();
   if(product==='markword')view.firstHeading=await page.locator('.markdown-body h1').boundingBox();
   report.views.push(view);
   if(product==='markword'){
    await page.locator('.activity-rail').getByRole('button',{name:'文件',exact:true}).click();await page.locator('.document-list[aria-busy="false"]').waitFor();await shot(page,product,phase,'library-'+name);
   }
   if(product==='kanso'&&width<760){
    await page.getByRole('button',{name:'編輯記錄：Attention Is All You Need',exact:true}).click();await page.getByRole('dialog',{name:'編輯資料庫記錄',exact:true}).waitFor();await shot(page,product,phase,'record-'+name);
   }
   await context.close();
  }
 }
 await writeFile(resolve(out,product,'v07','comparison.json'),JSON.stringify(report,null,2)+'\n');
 console.log(product,JSON.stringify(report.views.map(({phase,name,meter,plot,firstHeading,audit})=>({phase,name,workspace:meter.workspace,plot,firstHeading,findings:audit.findings?.length}))), 'errors',report.pageErrors.length);
}
}finally{await browser.close();}
