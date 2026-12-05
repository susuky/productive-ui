import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='docs/reviews/v08/release-checks/current-refinements/viewer-followup';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const result={observedAt:new Date().toISOString(),publicRelease:'ba990a05b5c71506cb00ebfa90e616cd70f530a8',method:'Focused continuation after an ambiguous test locator. Product change at local 5840 fixes device-specific defaults on product switching; published 6ae viewer behavior stays recorded.',observations:[],failures:[]};
try{
for(const [phase,base] of [['public','https://susuky.github.io/productive-ui/'],['local-fixed','http://127.0.0.1:5840/']]){
 const c=await browser.newContext({viewport:{width:390,height:844}}),p=await c.newPage();
 await p.goto(base+'cases/',{waitUntil:'networkidle'});
 for(const product of ['atlas','kanso']){
  await p.locator('#product-select').selectOption(product);
  await p.getByRole('button',{name:'Compare',exact:true}).click();
  await p.locator('#reveal-position').fill('35');await p.locator('#reveal-position').dispatchEvent('input');
  await p.waitForFunction(()=>['before-image','after-image'].every(id=>{const i=document.getElementById(id);return i.complete&&i.naturalWidth>0}));
  const row={phase,product,selection:await p.locator('#view-select').inputValue(),images:await p.locator('#before-image,#after-image').evaluateAll(es=>es.map(i=>({src:i.src,width:i.naturalWidth,height:i.naturalHeight}))),reveal:await p.locator('#reveal-position').getAttribute('aria-valuetext')};
  await p.reload({waitUntil:'networkidle'});row.selectionAfterReload=await p.locator('#view-select').inputValue();
  await p.screenshot({path:out+'/'+phase+'-'+product+'.jpg',type:'jpeg',quality:85});result.observations.push(row);
  if(row.selection!==row.selectionAfterReload||!row.reveal?.startsWith('35 percent'))result.failures.push(row);
  if(phase==='local-fixed'&&product==='kanso'&&row.selection!=='reading-and-canvas-6-12')result.failures.push({reason:'Phone product switch did not use phone default',...row});
 }
 if(phase==='public'){
  await p.goto(base+'studies/squoosh/',{waitUntil:'networkidle'});
  for(const device of ['short','phone','desktop']){
   await p.locator('#study-viewport').selectOption(device);
   await p.locator('button[data-phase="before"]').click();await p.waitForFunction(()=>{const i=document.getElementById('study-image');return i.complete&&i.naturalWidth>0});
   const before=await p.locator('#study-image').getAttribute('src');
   await p.locator('button[data-phase="refined"]').click();await p.waitForFunction(()=>{const i=document.getElementById('study-image');return i.complete&&i.naturalWidth>0});
   const after=await p.locator('#study-image').getAttribute('src');
   const row={phase,product:'squoosh',device,before,after};result.observations.push(row);
   if(!before.includes('iteration-7/before-')||!after.includes('iteration-7/after-'))result.failures.push(row);
  }
  await p.screenshot({path:out+'/public-squoosh.jpg',type:'jpeg',quality:85});
 }
 await c.close();
}
}catch(e){result.failures.push(e.stack||String(e));process.exitCode=1}
finally{await browser.close();await writeFile(out+'/observations.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1}
