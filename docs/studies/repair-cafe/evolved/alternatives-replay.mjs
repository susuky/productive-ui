import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
const root='/tmp/productive-ui-v08-novice/repair-cafe-evolved';
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:390,height:664},storageState:root+'/evidence/entered-work.json'});
const page=await context.newPage();
for(const variant of ['refinement','availability-first']){
 await page.goto('http://127.0.0.1:38989/evidence/before-source/index.html');await page.locator('[data-edit="s4"]').click();
 await page.evaluate(variant=>{
 const body=document.querySelector('.form-body'),row=document.querySelector('.form-row');
 const panel=document.createElement('section');panel.innerHTML='<p style="margin:0 0 10px;color:#8a3c1b;font-size:13px">Elliot overlaps Lamps &amp; little electronics, 13:30–13:45.</p><button type="button" style="width:100%;text-align:left">Move to 12:15–13:30 <span style="font-size:12px;font-weight:400">· 15 min earlier</span></button>';
 panel.style='padding:12px;background:#fae7d8;border-radius:5px';
 if(variant==='refinement'){row.after(panel)}else{
  document.querySelector('#editor-heading').textContent='Chairs, stools & small fixes';
  document.querySelector('#editor-kicker').textContent='WORKBENCH 2';
  document.querySelector('.dialog-head').style.padding='13px 18px';
  document.querySelector('#editor-heading').style.fontSize='23px';
  const title=document.querySelector('#title').closest('label'), station=document.querySelector('#station').closest('label'), notes=document.querySelector('#notes').closest('label');
  const details=document.createElement('details');details.innerHTML='<summary style="font-size:13px">Session details &amp; notes</summary>';details.append(title,station,notes);body.append(details);
  body.prepend(row,panel);
  body.style.gap='12px';
 }
 document.activeElement.blur();
 },variant);
 await page.screenshot({path:root+'/evidence/alternative-'+variant+'.png'});
 await fs.copyFile(root+'/evidence/alternative-'+variant+'.png','/home/nvidia/ping/productive-ui/.artifacts/v08/novice/evolved/alternative-'+variant+'.png');
}
await browser.close();