import fs from 'node:fs';
import {chromium,launch,urls,input,out,ready,nativeImport,nativeExport,equal,nativeState,resetScroll,screenshot,write,enlargeText,restoreText} from './common.mjs';
const browser=await chromium.launch(launch),checks=[],errors=[];
const record=(name,data,passed)=>{checks.push({name,passed,...data});write('accepted-native-functionality.json',{checks,errors});console.log(JSON.stringify(checks.at(-1)));};
let page;
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
 page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));await ready(page,urls.after);await nativeImport(page);
 const imported=await nativeExport(page,'accepted-native-import-roundtrip.json');
 record('complete native import/export',{jobs:imported.jobs.length,artworks:Object.keys(imported.artworks),jobOrder:imported.jobs.map(j=>j.id)},equal(imported,input));
 await page.locator('#quantity').click();await page.keyboard.press('Control+a');await page.keyboard.type('420');
 const typed=await page.locator('#quantity').inputValue(),undoSequence=[],redoSequence=[];
 for(let n=0;n<10;n++){await page.keyboard.press('Control+z');undoSequence.push(await page.locator('#quantity').inputValue());if(undoSequence.at(-1)==='300')break;}
 for(let n=0;n<undoSequence.length;n++){await page.keyboard.press('Control+Shift+z');redoSequence.push(await page.locator('#quantity').inputValue());}
 record('native keyboard Undo/Redo',{typed,undoSequence,redoSequence},typed==='420'&&undoSequence.at(-1)==='300'&&redoSequence.at(-1)==='420');
 await screenshot(page,'accepted-native-keyboard-redo');
 await page.locator('#save').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#quantity').value==='420');
 const expected420=structuredClone(input);expected420.jobs[0].quantity=420;
 const firstSave=await nativeExport(page,'accepted-native-first-save-reload.json');
 record('first Save and reload',{quantity:await page.locator('#quantity').inputValue(),total:await page.locator('#total').innerText(),status:await page.locator('#save-message').innerText()},equal(firstSave,expected420));
 await nativeImport(page);await page.locator('#compare').click();
 const options=await page.locator('.quantity-option').allTextContents();
 await screenshot(page,'accepted-native-original-compare-three-prices');
 record('original Compare three prices',{options},options.length===3&&options[0].includes('$87.20')&&options[1].includes('$95.00')&&options[2].includes('$110.60'));
 await page.locator('[data-quantity="420"]').click();
 record('Compare chooses pending',{quantity:await page.locator('#quantity').inputValue(),focus:await page.evaluate(()=>document.activeElement.id)},(await nativeState(page)).drafts['MP-1042'].quantity===420&&(await nativeState(page)).jobs[0].quantity===300);
 await nativeImport(page,'original-pending-transfer.json');await page.reload();await page.waitForFunction(()=>document.querySelector('#quantity').value==='420');
 const originalPending=JSON.parse(fs.readFileSync(out+'/original-pending-transfer.json','utf8'));
 const pendingExport=await nativeExport(page,'accepted-native-pending-recovered.json');
 await page.locator('#save-message').click();
 const rows=await page.locator('#changed-values>div').allTextContents();await screenshot(page,'accepted-native-pending-review-desktop');
 await page.keyboard.press('Escape');const focus=await page.evaluate(()=>document.activeElement.id);
 record('recovered pending review',{saved:(await nativeState(page)).jobs[0].quantity,pending:(await nativeState(page)).drafts['MP-1042'].quantity,rows,openActions:1,escapeFocus:focus},equal(pendingExport,originalPending)&&rows.length===2&&rows[0].includes('300')&&rows[0].includes('420')&&rows[1].includes('$95.00')&&rows[1].includes('$110.60')&&focus==='save-message');
 await page.locator('#discard').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#quantity').value==='300');
 const discarded=await nativeExport(page,'accepted-native-pending-discarded.json');
 record('Discard pending and reload',{quantity:await page.locator('#quantity').inputValue(),total:await page.locator('#total').innerText()},equal(discarded,input));
 await page.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='morrow-press-v1')throw new DOMException('Write failure','QuotaExceededError');return window.originalSetItem.call(this,k,v);};});
 await page.locator('#quantity').fill('444');await page.locator('#save').click();
 const storedFailure=await nativeState(page),visibleFailure=await page.locator('#save-message').innerText(),pendingFailure=await nativeExport(page,'accepted-native-write-failure-memory-export.json');
 await screenshot(page,'accepted-native-write-failure');
 record('forced write failure preserves saved state and recoverable memory',{visibleFailure,storedSaved:storedFailure.jobs[0].quantity,storedDrafts:storedFailure.drafts,visibleQuantity:await page.locator('#quantity').inputValue(),exportedPending:pendingFailure.drafts['MP-1042'].quantity},equal(storedFailure,input)&&pendingFailure.drafts['MP-1042'].quantity===444&&visibleFailure.startsWith('Could not save'));
 await page.locator('#save-message').click();await screenshot(page,'accepted-native-write-failure-review');await page.keyboard.press('Escape');
 await page.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;});await page.locator('#save').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#quantity').value==='444');
 const expected444=structuredClone(input);expected444.jobs[0].quantity=444;
 record('retry after write failure',{quantity:await page.locator('#quantity').inputValue(),status:await page.locator('#save-message').innerText()},equal(await nativeExport(page,'accepted-native-write-failure-retry.json'),expected444));
 await nativeImport(page);
 const artResults=[];
 for(const job of input.jobs){
  await page.locator('[data-job="'+job.id+'"]').click();await page.locator('#open-art').click();
  const art=await page.locator('#full-art').evaluate(e=>({decoded:e.complete&&e.naturalWidth>0,width:e.naturalWidth,alt:e.alt}));
  await screenshot(page,'accepted-native-original-art-'+job.id);await page.keyboard.press('Escape');artResults.push({id:job.id,...art});
 }
 record('all four original artworks and full content',{artResults,longTitle:await page.locator('#job-title').innerText(),longNotes:await page.locator('#notes').inputValue()},artResults.every(a=>a.decoded)&&equal((await nativeState(page)).artworks,input.artworks)&&await page.locator('#notes').inputValue()===input.jobs[3].notes);
 await page.locator('#edit-details').focus();await page.keyboard.press('Enter');await page.keyboard.press('Escape');
 record('details Escape returns to opener',{focus:await page.evaluate(()=>document.activeElement.id)},await page.evaluate(()=>document.activeElement.id)==='edit-details');
 await page.locator('#search').fill('no-matching-morrow-191');const noResults=await page.locator('#empty').isVisible();await page.locator('#clear-search').click();await page.locator('#filter').selectOption('Ready');const readyCount=await page.locator('.job-item').count();await page.locator('#filter').selectOption('all');
 record('search, empty and status filter',{noResults,readyCount},noResults&&readyCount===2);
 await page.locator('#new').click();await page.locator('#details-form [name="title"]').fill('Morrow 191 test cards');await page.getByRole('button',{name:'Apply details',exact:true}).click();await page.locator('#notes').fill('Native new-job save.');await page.locator('#save').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#job-title').textContent==='Morrow 191 test cards');
 const added=await nativeExport(page,'accepted-native-new-job.json');record('new job details, notes and Save',{jobs:added.jobs.length,newJob:added.jobs.at(-1)},added.jobs.length===5&&equal(added.jobs.slice(0,4),input.jobs)&&added.jobs.at(-1).notes==='Native new-job save.');
 await context.close();
 for(const [width,height] of [[390,844],[320,568]]){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));await ready(page,urls.after);await nativeImport(page,'original-pending-transfer.json');await page.reload();await page.waitForFunction(()=>document.querySelector('#quantity').value==='420');
  const transferEqual=equal(await nativeState(page),originalPending);
  await page.locator('#save-message').click();await screenshot(page,'accepted-native-pending-review-'+width);await page.keyboard.press('Escape');await page.locator('#discard').click();
  await page.locator('#compare').click();const opts=await page.locator('.quantity-option').allTextContents();await page.locator('[data-quantity="420"]').click();await page.locator('#save').click();await page.reload();await page.waitForFunction(()=>document.querySelector('#quantity').value==='420');
  const phone=await nativeExport(page,'accepted-native-phone-'+width+'-saved.json');
  await resetScroll(page);await screenshot(page,'accepted-native-phone-'+width+'-saved');
  record('phone '+width+' transfer, review, Discard, Compare and Save',{transferEqual,opts,quantity:await page.locator('#quantity').inputValue(),scrollWidth:await page.evaluate(()=>document.documentElement.scrollWidth)},transferEqual&&equal(phone,expected420)&&await page.evaluate(()=>document.documentElement.scrollWidth)<=width);
  await page.locator('#back').click();await page.locator('[data-job="MP-1039"]').click();await page.locator('#open-art').click();await screenshot(page,'accepted-native-phone-'+width+'-long-title-art');await page.keyboard.press('Escape');
  record('phone '+width+' long title/notes preserved',{title:await page.locator('#job-title').innerText(),notes:await page.locator('#notes').inputValue()},await page.locator('#notes').inputValue()===input.jobs[3].notes);
  await ctx.close();
 }
} catch(e){record('unexpected test failure',{message:String(e),stack:e.stack},false);if(page&&!page.isClosed())await screenshot(page,'accepted-native-failure');throw e;}finally{write('accepted-native-functionality.json',{checks,errors,allPassed:checks.every(c=>c.passed)&&errors.length===0});await browser.close();}
