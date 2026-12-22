import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {browser,productOrigin,done,work} from './helpers.mjs';
const catalog=JSON.parse(await readFile(new URL('../../docs/work/catalog.json',import.meta.url),'utf8')).projects;
const observed=[];
const cases=[
 ['edit subtitles',['subtitle-studio']],
 ['split a bill',['fairshare']],
 ['make a client quote',['scope']],
 ['study flashcards',['recall']],
 ['keep coffee tasting notes',['coffee-notes']],
 ['track table tennis scores',['court-score']],
 ['draw a bead pattern',['loomlet']],
 ['plan a show',['cue-desk']],
 ['repair shoe pickup',['shoe-bench']],
 ['字幕',['subtitle-studio']],
 ['分帳',['fairshare']],
 ['報價',['scope','frame-studio','plan-foundry']],
 ['背單字',['recall']],
 ['桌球計分',['court-score']],
 ['咖啡紀錄',['coffee-notes']],
 ['borrow tools',['borrowed']],
 ['手機分帳工具',['fairshare']],
 ['手機 分帳',['fairshare']],
 ['分帳工具',['fairshare']],
 ['背單字工具',['recall']],
 ['mobile bill splitter',['fairshare']],
 ['剪字幕',['subtitle-studio']],
 ['聚餐分錢',['fairshare']],
 ['均攤',['fairshare']],
 ['AA制',['fairshare']],
 ['stage input list',['patchsheet']],
 ['change microphones',['patchsheet']],
 ['麥克風',['patchsheet']],
 ['音控 CSV',['patchsheet']],
 ['patchsheet',['patchsheet']],
 ['print inventory labels',['label-sheet']],
 ['庫存標籤',['label-sheet']],
 ['astronomy software',[]]
];
try {
 for(const [width,height] of [[1440,900],[390,640],[320,480]]){
  const c=await browser.newContext({viewport:{width,height},hasTouch:width<600});
  const p=await c.newPage();
  await p.goto(productOrigin+'/work/');
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForFunction(()=>[...document.querySelectorAll('.work-image img')].filter(img=>img.getBoundingClientRect().top<innerHeight).every(img=>img.complete&&img.naturalWidth>0));
  const formats=await p.locator('#project-format option').evaluateAll(xs=>xs.map(x=>x.value));
  for(const format of new Set(catalog.map(item=>item.format))) assert(formats.includes(format),'missing format filter: '+format);
  const geometry=await p.evaluate(()=>({controls:document.querySelector('.work-controls').getBoundingClientRect().toJSON(),first:document.querySelector('.work-card').getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth-innerWidth}));
  assert.equal(geometry.overflow,0);
  if(width>=680){
   const tops=await p.locator('.work-search,#project-type,#project-job,#project-format').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().top));
   assert(Math.max(...tops)-Math.min(...tops)<2,'desktop search and filters stay on one row');
  }
  await p.screenshot({path:work+'/catalog-after-'+width+'.jpg',quality:85});
  if(width<600)assert(geometry.first.bottom<=height,'first tool and its task fit the short phone: '+JSON.stringify(geometry));
  observed.push({viewport:[width,height],geometry});
  for(const [q,ids] of cases){
   await p.getByRole('searchbox').fill(q);
   const actual=await p.locator('.work-card:visible').evaluateAll(xs=>xs.map(x=>x.id));
   assert.deepEqual(actual,ids,width+' query '+q);
   observed.push({width,q,ids:actual});
  }
  await p.getByRole('button',{name:'Show all projects'}).click();
  assert.equal(await p.locator('.work-card:visible').count(),catalog.length);
  if(width<600)await p.locator('.work-filters>summary').tap();
  await p.locator('#project-job').selectOption('business');
  assert.deepEqual(await p.locator('.work-card:visible').evaluateAll(xs=>xs.map(x=>x.id)),['fairshare','scope','plan-foundry']);
  assert.equal(await p.locator('#active-filter-count').textContent(),'1');
  await p.locator('#project-format').selectOption('document');
  assert.deepEqual(await p.locator('.work-card:visible').evaluateAll(xs=>xs.map(x=>x.id)),['scope']);
  if(width<600){
   await p.screenshot({path:work+'/catalog-filters-'+width+'.jpg',quality:85});
   await p.keyboard.press('Escape');
   assert.equal(await p.locator('.work-filters').getAttribute('open'),null);
   assert(await p.locator('.work-filters>summary').evaluate(e=>e===document.activeElement));
  }
  await p.reload();
  assert.deepEqual(await p.locator('.work-card:visible').evaluateAll(xs=>xs.map(x=>x.id)),['scope']);
  assert.equal(await p.locator('#active-filter-count').textContent(),'2');
  await p.goBack();
  assert.deepEqual(await p.locator('.work-card:visible').evaluateAll(xs=>xs.map(x=>x.id)),['fairshare','scope','plan-foundry']);
  await p.goForward();
  assert.deepEqual(await p.locator('.work-card:visible').evaluateAll(xs=>xs.map(x=>x.id)),['scope']);
  if(width<600){
   await p.setViewportSize({width:1000,height:720});
   await p.waitForFunction(()=>document.querySelector('.work-filters').open);
   assert(await p.locator('#project-type').isVisible());
   assert(await p.locator('#project-job').isVisible());
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>!document.querySelector('.work-filters').open);
   assert.equal(await p.locator('.work-filters').getAttribute('open'),null);
  }
  await p.getByRole('searchbox').fill('astronomy');
  await p.getByRole('button',{name:'Show all projects'}).click();
  assert.equal(await p.locator('.work-card:visible').count(),catalog.length);
  assert.equal(await p.getByRole('searchbox').inputValue(),'');
  assert(await p.getByRole('searchbox').evaluate(e=>e===document.activeElement));
  await p.locator('#recall>a').click();
  await p.waitForURL('**/apps/recall/');
  assert(await p.getByRole('button',{name:'Import CSV',exact:true}).isVisible());
  await p.goBack();
  await p.getByRole('searchbox').fill('stage input list');
  await p.locator('#patchsheet>a').click();
  await p.waitForURL('**/apps/patchsheet/');
  assert(await p.getByRole('button',{name:'Import CSV',exact:true}).isVisible());
  await p.waitForFunction(()=>!document.querySelector('#csv').disabled);
  assert(await p.getByRole('button',{name:'Export all sets as CSV',exact:true}).isEnabled());
  await c.close();
  console.log('Catalog discovery, filters, history and open passed',width,height);
 }
 await writeFile(work+'/catalog-observations.json',JSON.stringify({observedAt:new Date().toISOString(),cases,observed},null,2));
} finally {await done();}
