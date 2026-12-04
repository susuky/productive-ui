import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {auditInterface} from '../../../../../../skills/productive-ui/scripts/audit-interface.mjs';
const arm=process.argv[2]||'before',url='http://127.0.0.1:5843',out=resolve('docs/studies/squoosh/v08/iteration-2/accessibility-finish');
await mkdir(out,{recursive:true});
const report={arm,startedAt:new Date().toISOString(),cases:[]};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
async function settle(page,old){await page.waitForFunction(old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a&&a.href.startsWith('blob:')&&a.href!==old},old,{timeout:90000})}
async function change(page,fn){const old=await page.locator('a[download]').last().getAttribute('href');await fn();await settle(page,old)}
async function capture(page,device){
 const metrics=await page.evaluate(()=>{
  const b=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
  const visible=e=>e.getClientRects().length&&!e.closest('[inert]');
  return {zoom:[...document.querySelectorAll('button')].filter(e=>e.getAttribute('aria-label')?.startsWith('Zoom ')&&e.querySelector('span')).map(e=>({text:e.textContent,font:getComputedStyle(e).fontSize,color:getComputedStyle(e).color,...b(e)})),
   numeric:[...document.querySelectorAll('input[type=number]')].filter(visible).map(e=>({value:e.value,labelledBy:e.getAttribute('aria-labelledby'),label:(e.getAttribute('aria-labelledby')||'').split(' ').map(id=>document.getElementById(id)?.textContent||'').join(' ').trim(),...b(e)})),
   utilities:[...document.querySelectorAll('button[title]')].filter(e=>visible(e)&&/Copy settings|Save side settings|Import saved side settings/.test(e.title)).map(e=>({title:e.title,disabled:e.disabled,...b(e)})),
   badges:[...document.querySelectorAll('[class*="_percent-output_"]')].map(e=>{const v=e.querySelector('[class*="_size-value_"]');return {text:e.textContent,background:getComputedStyle(e).backgroundColor,color:getComputedStyle(v).color,font:getComputedStyle(v).fontSize,...b(e)}}),
   toolbar: b(document.querySelector('[aria-label="Fit image"]').closest('[class*="_controls_"]')),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)
  };
 });
 const audit=await page.evaluate(auditInterface,{});
 await page.screenshot({path:out+'/'+arm+'-'+device+'.jpg',quality:92});
 return {metrics,audit};
}
try{
 for(const[device,viewport]of[['phone',{width:390,height:640}],['short',{width:320,height:568}],['desktop',{width:1440,height:900}]]){
  const phone=device!=='desktop',context=await browser.newContext({viewport,isMobile:phone,hasTouch:phone,acceptDownloads:true,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await context.newPage(),item={device,viewport,errors:[],checks:[]};report.cases.push(item);
  page.on('pageerror',e=>item.errors.push(e.message));
  try{
   await page.goto(url);await page.getByRole('button',{name:/Large photo/}).click();
   await page.waitForFunction(()=>[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length===2,null,{timeout:90000});
   const dismiss=page.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();
   await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForTimeout(1600);
   if(phone){await page.locator('[data-panel-toggle]').last().click();await page.waitForTimeout(400)}
   const panel=phone?page.locator('multi-panel > :nth-child(4)'):page.locator('[data-fit-panel]').last();
   await change(page,()=>panel.locator('input[name=quality]').fill('55'));
   item.default=await capture(page,device);
   if(!phone)await page.locator('[class*="_percent-output_"]').last().screenshot({path:out+'/'+arm+'-blue-badge.png'});
   if(arm==='after'){
    assert.equal(item.default.metrics.overflow,0);assert.equal(item.default.metrics.toolbar.height,phone?102:57);
    assert(item.default.metrics.zoom.every(x=>parseFloat(x.font)>=12));
    assert(item.default.metrics.numeric.every(x=>x.label&&x.height>=24&&x.width>=24));
    assert(item.default.metrics.utilities.filter(x=>!x.disabled).every(x=>x.height>=24&&x.width>=24));
    assert.equal(item.default.audit.findings.length,0,'Default audit findings resolved');
    const number=panel.getByRole('spinbutton',{name:'Quality:',exact:true});await number.focus();await change(page,()=>number.press('ArrowUp'));assert.equal(await panel.locator('input[name=quality]').inputValue(),'56');
    if(phone){const b=await number.boundingBox();await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);assert(await number.evaluate(e=>e===document.activeElement))}
    await change(page,()=>number.fill('55'));await number.press('Tab');
    const downloadEvent=page.waitForEvent('download');await page.locator('a[download]').last().click();const file=await downloadEvent;await file.saveAs(out+'/'+device+'-quality55-'+file.suggestedFilename());item.download={filename:file.suggestedFilename(),bytes:(await readFile(await file.path())).length};
    item.checks.push('Named numeric Quality field accepts keyboard and phone touch; actual quality55 JPEG downloads');
   }
   if(!phone){
    await panel.getByRole('button',{name:'Copy settings to other side',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('[class*="_percent-output_"]').textContent.includes('80'),null,{timeout:90000});
    await page.locator('[class*="_percent-output_"]').first().screenshot({path:out+'/'+arm+'-pink-badge.png'});
    item.bothBadges=await page.locator('[class*="_percent-output_"]').evaluateAll(els=>els.map(e=>({text:e.textContent,background:getComputedStyle(e).backgroundColor,color:getComputedStyle(e.querySelector('[class*="_size-value_"]')).color})));
    if(arm==='after'){
     const save=panel.getByRole('button',{name:'Save side settings',exact:true});await save.focus();await save.press('Enter');if(await dismiss.isVisible())await dismiss.click();
     await change(page,()=>panel.getByRole('spinbutton',{name:'Quality:',exact:true}).fill('60'));
     await change(page,()=>panel.getByRole('button',{name:'Import saved side settings',exact:true}).click());assert.equal(await panel.locator('input[name=quality]').inputValue(),'55');
     item.checks.push('Expanded utility targets retain keyboard Save, Import and Copy behavior');
    }
   }
   assert.deepEqual(item.errors,[]);item.passed=true;
  }catch(e){item.passed=false;item.failure=e.stack}
  finally{await context.close();console.log(JSON.stringify({arm,device,passed:item.passed,findings:item.default?.audit.findings.length,failure:item.failure}));await writeFile(out+'/'+arm+'-audit.json',JSON.stringify(report,null,2)+'\n')}
 }
}finally{await browser.close();report.passed=report.cases.every(x=>x.passed);report.completedAt=new Date().toISOString();await writeFile(out+'/'+arm+'-audit.json',JSON.stringify(report,null,2)+'\n');if(!report.passed)process.exitCode=1}
