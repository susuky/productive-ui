const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const assert = require('node:assert/strict');
const url=pathToFileURL(path.resolve('app/index.html')).href;
const file=process.argv[2] || 'first';
const plan=JSON.parse(fs.readFileSync('app/mixtures.json','utf8'));
let browser, page;
const errors=[], network=[];
const progress=message=>console.log('PASS',message);
const shot=tag=>page.screenshot({path:'checks/'+file+'-'+tag+'.png',fullPage:true});
const text=selector=>page.locator(selector).textContent();
const value=selector=>page.locator(selector).inputValue();
async function load(width,height) {
  const context=await browser.newContext({viewport:{width,height},offline:true,acceptDownloads:true});
  page=await context.newPage();
  page.setDefaultTimeout(3000);
  page.on('pageerror',e=>{console.log('Page error',e);errors.push(String(e))});
  page.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())});
  await page.goto(url);
}
async function download(ext) {
  await page.click('#export');
  const [d]=await Promise.all([page.waitForEvent('download'),page.click('#'+ext)]);
  const name='checks/'+file+'-plan.'+ext;
  await d.saveAs(name);
  return fs.readFileSync(name,'utf8');
}
async function importPlan(p) {
  await page.setInputFiles('#file',{name:'workshop.json',mimeType:'application/json',buffer:Buffer.from(typeof p==='string'?p:JSON.stringify(p))});
}
async function edit(selector,v) {
  await page.locator(selector).fill(v);
  await page.locator(selector).press('Tab');
}
async function run(){
  console.log(new Date().toISOString(), file, 'offline file://');
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  await load(1366,768);
  await shot('desktop');
  console.log((await text('#balance')).trim());
  assert.equal(await page.locator('.row').count(),4);
  assert.equal(await text('#left'),'19.90 mL left');
  assert.equal(await text('#totalStock .amount'),'100.10 mL');
  assert.equal(await text('#totalWater .amount'),'389.90 mL');
  assert.deepEqual(await page.locator('.row .stockInk .amount').allTextContents(),['30.00 mL','48.00 mL','9.60 mL','12.50 mL']);
  assert.deepEqual(await page.locator('.row .water .amount').allTextContents(),['120.00 mL','27.00 mL','230.40 mL','12.50 mL']);
  assert.equal(await text('#notes'),plan.notes);
  progress('seed names, Unicode and multiline notes, stock and water by row, totals');
  const original=JSON.parse(await download('json'));
  assert.deepEqual(original,plan);
  await edit('#volume-2','1000.123456789');
  await edit('#concentration-2','3.123456');
  assert.equal(await value('#volume-2'),'1000.123456789');
  await page.locator('#volume-2').blur();
  assert.equal(await value('#volume-2'),'1000.12');
  assert.ok((await text('#left')).startsWith('Short by'));
  await shot('shortage');
  const exact=JSON.parse(await download('json'));
  assert.equal(exact.mixtures[2].volume,1000.123456789);
  assert.equal(exact.mixtures[2].concentration,3.123456);
  assert.deepEqual(exact.mixtures[0],plan.mixtures[0]);
  const csv=await download('csv');
  assert.ok(csv.includes('Short by'));
  progress('edit duplicate independently, shortage, two-place display and exact JSON');
  await page.reload();
  await page.click('#undo');
  assert.equal(await value('#volume-2'),'1000.12');
  assert.equal(await value('#concentration-2'),'0.50');
  await page.keyboard.press('Control+z');
  assert.equal(await text('#left'),'19.90 mL left');
  await page.click('#redo');
  await page.click('#undo');
  progress('reload, undo in order, keyboard and redo');
  await edit('#available-stock','100.1');
  assert.equal(await text('#left'),'0.00 mL left');
  await edit('#available-stock','100.09999');
  assert.equal(await text('#left'),'Short by <0.01 mL');
  await page.click('#undo');
  await page.click('#undo');
  for(const [sel,v] of [['#strength-stock','0'],['#available-stock','-1'],['#concentration-0','-2'],['#volume-0','0'],['#volume-0','NaN'],['#volume-0',''],['#concentration-0','12.5001']]){
    await edit(sel,v);
    assert.equal(await page.locator(sel).getAttribute('aria-invalid'),'true');
    assert.ok(await page.isDisabled('#export'));
    await page.click('#undo');
  }
  await edit('#concentration-0','0');
  assert.equal(await text('.row:first-child .stockInk .amount'),'0.00 mL');
  await edit('#concentration-0','12.5');
  assert.equal(await text('.row:first-child .water .amount'),'0.00 mL');
  await page.click('#undo');await page.click('#undo');
  progress('zero, equality, negative, excessive, missing, non-numeric values, fractional shortage');
  await page.locator('.remove').nth(2).click();
  await page.reload(); assert.equal(await page.locator('.row').count(),3);
  await page.click('#undo');
  assert.equal(await text('.row:nth-child(3) p'),'Table 3');
  await page.locator('#add').press('Enter');
  await page.keyboard.type('Blue wash');
  await page.keyboard.press('Tab');
  await page.keyboard.type('2.56789');
  await page.keyboard.press('Tab');
  await page.keyboard.type('24.1357');
  await page.keyboard.press('Tab');
  await page.locator('textarea').fill('Mélange "bleu", B\nTable 5');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.row').count(),5);
  const added=JSON.parse(await download('json'));
  assert.equal(added.mixtures[4].name,'Blue wash');
  assert.equal(added.mixtures[4].volume,24.1357);
  assert.equal(added.mixtures[4].concentration,2.56789);
  progress('delete, reload and restore, full keyboard add with repeated name and quoted multiline note');
  await load(360,780);
  await shot('mobile');
  await importPlan(added);
  await page.waitForFunction(()=>document.querySelector('#count').textContent==='5');
  assert.deepEqual(JSON.parse(await download('json')),added);
  const csv2=await download('csv');
  assert.ok(csv2.includes('"Mélange ""bleu"", B\nTable 5"'));
  for(const invalid of ['{', {...added,mixtures:[added.mixtures[0],added.mixtures[0]]},{...added,stock:{...added.stock,concentration:0}}]){
    await importPlan(invalid);await page.waitForSelector('#notice');
    await page.click('#notice button');
    assert.equal(await page.locator('.row').count(),5);
  }
  progress('fresh offline context JSON roundtrip, CSV escaped UTF-8, malformed imports kept current plan');
  await page.locator('.edit').last().click();
  await page.fill('textarea','Tint sample');
  await page.click('#apply');
  assert.equal(await text('.row:last-child p'),'Tint sample');
  await page.click('#details');
  await page.fill('textarea','New workshop');
  await page.click('#apply');
  assert.equal(await text('#notes'),'New workshop');
  for(const width of [320,360,390,430,744,768,900,1024,1440]){
    await page.setViewportSize({width,height:740});
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
    assert.equal(overflow,0,'horizontal scrolling at '+width);
  }
  await page.setViewportSize({width:320,height:650});
  while (await page.locator('.remove').count()) await page.locator('.remove').last().click();
  await page.reload();
  assert.equal(await text('#left'),'120.00 mL left');
  await shot('empty');
  assert.deepEqual(JSON.parse(await download('json')).mixtures,[]);
  await page.click('#undo');assert.equal(await page.locator('.row').count(),1);
  progress('mobile editing, no document overflow 320–1440, empty workspace persists and restores');
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  progress('no page errors or HTTP requests');
}
run().catch(async err=>{
  console.error(err); if(page)await shot('failure'); process.exitCode=1;
}).finally(async()=>{if(browser)await browser.close();console.log(new Date().toISOString())});

