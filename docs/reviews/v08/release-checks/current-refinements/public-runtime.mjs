import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='docs/reviews/v08/release-checks/current-refinements/public';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const base='https://susuky.github.io/productive-ui/';
const result={observedAt:new Date().toISOString(),release:'6ae00b2400c6c326c89122367933a91034f1bcc2',method:'Actual public runtime in fresh Chromium contexts; focused loading and published viewer operation. Full workflows are retained separately.',apps:[],viewers:[],failures:[]};
try{
 for(const item of [{id:'coffee',path:'new-product',text:'品飲手記'},{id:'queue',path:'existing-product',text:'Billing worker retry'},{id:'mend',path:'continuation',text:'Toasters & kettles'}])for(const viewport of [{width:1440,height:900},{width:390,height:664}]){
  const c=await browser.newContext({viewport}),p=await c.newPage(),errors=[],http=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)http.push({url:r.url(),status:r.status()})});
  const response=await p.goto(base+'studies/current-input/'+item.path+'/refinement-1/app/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
  const observed=await p.evaluate(()=>({title:document.title,text:document.body.innerText,overflow:document.documentElement.scrollWidth>innerWidth,loadedImages:[...document.images].every(i=>i.complete&&i.naturalWidth>0)}));
  const row={id:item.id,status:response.status(),viewport,expected:observed.text.includes(item.text),overflow:observed.overflow,images:observed.loadedImages,errors,http};
  await p.screenshot({path:out+'/'+item.id+'-'+viewport.width+'.jpg',type:'jpeg',quality:84});result.apps.push(row);
  if(row.status!==200||!row.expected||row.overflow||!row.images||errors.length||http.length)result.failures.push(row);await c.close();
 }
 const c=await browser.newContext({viewport:{width:390,height:844}}),p=await c.newPage();
 await p.goto(base+'cases/',{waitUntil:'networkidle'});
 const counts=await p.evaluate(async()=>{const {cases}=await import(new URL('product-data.js',location.href).href);return {products:cases.length,views:cases.reduce((n,c)=>n+c.views.length,0)}});
 result.caseCounts=counts;if(counts.products!==6||counts.views!==125)result.failures.push({counts});
 for(const product of ['atlas','kanso']){
  await p.locator('#product-select').selectOption(product);
  await p.locator('[data-mode="compare"]').click();
  await p.locator('#reveal-position').fill('35');await p.locator('#reveal-position').dispatchEvent('input');
  await p.waitForFunction(()=>['before-image','after-image'].every(id=>{const i=document.getElementById(id);return i.complete&&i.naturalWidth>0}));
  const row={product,url:p.url(),selection:await p.locator('#view-select').inputValue(),images:await p.locator('#before-image,#after-image').evaluateAll(es=>es.map(i=>({src:i.src,width:i.naturalWidth,height:i.naturalHeight}))),reveal:await p.locator('#reveal-position').getAttribute('aria-valuetext')};
  await p.reload({waitUntil:'networkidle'});row.selectionAfterReload=await p.locator('#view-select').inputValue();
  await p.screenshot({path:out+'/'+product+'-viewer.jpg',type:'jpeg',quality:84});result.viewers.push(row);
  if(row.selection!==row.selectionAfterReload||!row.reveal?.startsWith('35 percent'))result.failures.push(row);
 }
 await p.goto(base+'studies/squoosh/',{waitUntil:'networkidle'});
 for(const device of ['short','phone','desktop']){
  await p.locator('#study-viewport').selectOption(device);await p.locator('[data-phase="before"]').click();
  await p.waitForFunction(()=>{const i=document.getElementById('study-image');return i.complete&&i.naturalWidth>0});
  const before=await p.locator('#study-image').getAttribute('src');
  await p.locator('[data-phase="refined"]').click();await p.waitForFunction(()=>{const i=document.getElementById('study-image');return i.complete&&i.naturalWidth>0});
  const after=await p.locator('#study-image').getAttribute('src');
  result.viewers.push({product:'squoosh',device,before,after});
  if(!before.includes('iteration-7/before-')||!after.includes('iteration-7/after-'))result.failures.push({device,before,after});
 }
 await p.screenshot({path:out+'/squoosh-viewer.jpg',type:'jpeg',quality:84});await c.close();
}catch(e){result.failures.push(e.stack||String(e));process.exitCode=1}
finally{await browser.close();await writeFile(out+'/observations.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1}
