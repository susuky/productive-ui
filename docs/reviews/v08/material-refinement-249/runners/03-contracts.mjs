import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const req=createRequire(resolve('package.json'));
const {chromium}=req('playwright');
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
const results=[];
for(const name of ['empty','zero','default']){
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const result={name,errors};
 try{
  await page.goto('http://127.0.0.1:25070/candidate/'+name+'/material-preview.html');
  if(name==='empty'){
   assert.equal(await page.locator('.pui-record').count(),0);
   assert.equal(await page.locator('#record-detail').isVisible(),false);
   assert.equal(await page.getByText('No records yet',{exact:true}).isVisible(),true);
   await page.locator('#show-components').click();assert.equal(await page.locator('#components-dialog').isVisible(),true);await page.keyboard.press('Escape');
  }else if(name==='zero'){
   assert.equal(await page.locator('#record-meta').isVisible(),true);
   assert.equal(await page.locator('#record-meta').textContent(),'0');
   assert.equal(await page.locator('#record-value').textContent(),'0');
   assert.equal(await page.locator('#record-state').textContent(),'Waiting for input');
   await page.locator('#edit-record').click();
   assert.equal(await page.locator('#edit-meta').inputValue(),'0');
   assert.equal(await page.locator('#edit-value').inputValue(),'0');
   assert.equal(await page.locator('#edit-state').inputValue(),'waiting');
   await page.locator('#edit button[type=submit]').click();
   assert.equal(await page.locator('#record-meta').textContent(),'0');
  }else{
   assert.equal(await page.locator('.pui-record').count(),2);
   await page.locator('.pui-record').nth(1).click();
   assert.equal(await page.locator('#record-title').textContent(),'Second item with a longer title');
  }
  assert.equal(errors.length,0);result.passed=true;
 }catch(error){result.passed=false;result.error=error.stack;}
 results.push(result);await page.close();
}
await browser.close();
await writeFile(resolve('evidence/v08/material-refinement-249/contract-checks.json'),JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify(results,null,2));
if(results.some(r=>!r.passed))process.exitCode=1;
