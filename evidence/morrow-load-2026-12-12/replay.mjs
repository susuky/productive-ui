// Serve docs/studies/morrow-press with python3 -m http.server 8000 --directory docs/studies/morrow-press
// node evidence/morrow-load-2026-12-12/replay.mjs http://127.0.0.1:8000/ [--before]
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const url=process.argv[2], before=process.argv.includes('--before');
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[1440,900],[320,480]]){
  const touch=width===320;
  const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch});
  const page=await context.newPage(), copies=page.getByLabel('Copies',{exact:true});
  page.setDefaultTimeout(8000);
  const key=k=>page.keyboard.press(k);
  const activate=locator=>touch?locator.tap():locator.press('Enter');
  const tabToCopies=async()=>{
   for(let i=0;i<16;i++){
    await key('Tab');
    if(await copies.evaluate(el=>el===document.activeElement))break;
   }
  };
  const result={url,chrome:browser.version(),width,height,mode:touch?'tap':'tab'};
  // Delay the actual response, leaving the page, job data and storage untouched.
  const gate=Promise.withResolvers();
  await page.route('**/seed.json',route=>gate.promise.then(()=>route.continue()),{times:1});
  const request=page.waitForRequest('**/seed.json');
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await request;
  if(touch)await page.touchscreen.tap(125,244); // Centre of the original empty Copies field
  else await tabToCopies();
  await page.keyboard.type('231');
  result.loading={visible:await copies.isVisible(),copies:await copies.inputValue()};
  if(!before)result.loading.message=await page.getByRole('status').innerText();
  gate.resolve();
  await copies.waitFor();
  if(before)await page.getByRole('heading',{name:'Neighbourhood Seed Swap'}).waitFor();
  result.opened=await copies.evaluate(input=>({title:document.querySelector('#job-title').textContent,copies:input.value}));
  assert.equal(result.loading.visible,before);
  assert.equal(result.loading.copies,before?'231':'');
  assert.equal(result.opened.title,'Neighbourhood Seed Swap');
  assert.equal(result.opened.copies,'180');
  if(!before){
   if(touch)await copies.tap();
   else await tabToCopies();
   if(touch){await copies.fill('231')}
   else{await key('Control+a');await page.keyboard.type('231')}
   await page.reload();
   await copies.waitFor();
   result.draft=await copies.inputValue();
   assert.equal(result.draft,'231');
   if(touch)await page.getByRole('button',{name:'Save job'}).tap();
   else await key('Control+s');
   await page.getByText('Saved',{exact:true}).waitFor();
   await page.reload();
   await copies.waitFor();
   result.saved=await copies.inputValue();
   assert.equal(result.saved,'231');
   const download=page.waitForEvent('download');
   await activate(page.getByRole('button',{name:'Download quote'}));
   const quote=await context.newPage();
   await quote.setContent(await readFile(await (await download).path(),'utf8'));
   quote.setDefaultTimeout(5000);
   result.quote=await quote.getByText('231 copies',{exact:true}).innerText();
   result.total=await quote.locator('.total strong').last().innerText();
   assert.equal(result.total,'$81.75');
  }
  console.log(JSON.stringify(result));
  await context.close();
 }
}finally{await browser.close()}
