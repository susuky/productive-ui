const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright');
const fs=require('node:fs'); const path=require('node:path');
const out='/home/nvidia/ping/productive-ui/evidence/v08/release-checks/integration-318/publication-preview-second';
fs.mkdirSync(out,{recursive:true});
const base='http://127.0.0.1:26345/docs/';
const result={startedAt:new Date().toISOString(),pages:[],caseViews:[],galleryFilters:[],errors:[],requestsFailed:[]};
function save(){fs.writeFileSync(path.join(out,'observations.json'),JSON.stringify(result,null,2)+'\n');}
async function settle(page){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{})));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});}
async function inspect(page,label){await settle(page); const observation=await page.evaluate(()=>({url:location.href,title:document.title,description:document.querySelector('meta[name="description"]')?.content,canonical:document.querySelector('link[rel="canonical"]')?.href,robots:document.querySelector('meta[name="robots"]')?.content,heading:document.querySelector('h1')?.innerText,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,images:[...document.images].map(i=>({src:i.getAttribute('src'),currentSrc:i.currentSrc,complete:i.complete,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,width:i.width,height:i.height})),selections:[...document.querySelectorAll('select')].map(s=>({id:s.id,value:s.value,count:s.options.length,firstOptions:[...s.options].slice(0,12).map(o=>({value:o.value,text:o.text}))})),schemas:[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>{try{return JSON.parse(e.textContent)}catch(err){return {parseError:String(err)}}})}));result.pages.push({label,...observation});save();await page.screenshot({path:path.join(out,label+'.png'),fullPage:false});return observation;}
(async()=>{let browser;try{
browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
for(const size of [{width:1440,height:1000},{width:390,height:844}]){
 const context=await browser.newContext({viewport:size,deviceScaleFactor:1,acceptDownloads:true});
 const page=await context.newPage();page.on('pageerror',e=>{result.errors.push({url:page.url(),error:String(e)});save()});page.on('requestfailed',r=>{result.requestsFailed.push({url:r.url(),failure:r.failure()});save()});
 for(const [label,relative] of [['home',''],['work','work/'],['cases','cases/'],['evidence','evidence/'],['compare','compare/'],['cue','apps/cue-desk/'],['shoe','apps/shoe-bench/']]){
  const response=await page.goto(base+relative,{waitUntil:'load'});if(response.status()!==200)throw new Error(relative+' HTTP '+response.status());
  if(label==='work'){for(const picture of await page.locator('.work-card img').all()){await picture.scrollIntoViewIfNeeded();await picture.evaluate(i=>i.decode().catch(()=>{}));}await page.evaluate(()=>window.scrollTo(0,0));}
  if(label==='cases'){await page.waitForFunction(()=>[...document.querySelector('#view-select').options].some(o=>o.value.includes('314')));await page.evaluate(async()=>{await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})))});}
  const observed=await inspect(page,label+'-'+size.width);
  if(observed.scrollWidth>observed.clientWidth)result.errors.push({page:label,width:size.width,overflow:observed.scrollWidth-observed.clientWidth});
  if(label==='work'){
   const counts=await page.locator('.work-card').count();if(counts!==15)throw new Error('Expected 15 work cards, saw '+counts);
   for(const category of ['workspaces','shops','creative','tools','all']){
    if(size.width>600)await page.locator('[data-filter="'+category+'"]').click();else await page.locator('#project-type').selectOption(category);
    const visible=await page.locator('.work-card:visible').count();result.galleryFilters.push({width:size.width,category,visible});
   }
  }
  if(label==='cases'){
   for(const product of ['atlas','kanso']){
    await page.selectOption('#product-select',product);await settle(page);
    const values=await page.locator('#view-select option').evaluateAll(options=>options.filter(o=>/314|323/.test(o.value)).map(o=>({value:o.value,label:o.text})));
    for(const view of values){
     await page.selectOption('#view-select',view.value);await settle(page);
     await page.evaluate(async()=>{await Promise.all([...document.images].filter(i=>/iteration-(314|323)/.test(i.src)).map(i=>i.decode().catch(()=>{})))});
     const images=await page.locator('img').evaluateAll(images=>images.filter(i=>/iteration-(314|323)/.test(i.src)).map(i=>({src:i.getAttribute('src'),naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,complete:i.complete})));
     result.caseViews.push({width:size.width,product,...view,images});save();
     if(!images.length||images.some(i=>!i.naturalWidth))throw new Error('Case image failed '+view.value);
    }
    await page.selectOption('#view-select',values[0].value);await inspect(page,'case-'+product+'-'+size.width);
   }
  }
  if(label==='cue'||label==='shoe'){
   await page.waitForFunction(()=>navigator.serviceWorker?.controller||document.readyState==='complete');
   const registration=await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return{scope:r.scope,active:r.active?.scriptURL}});
   result.pages.at(-1).serviceWorker=registration;
  }
  save();
 }
 await context.close();
}
result.completedAt=new Date().toISOString();result.completed=true;save();
console.log(JSON.stringify({completed:result.completed,pages:result.pages.length,caseViews:result.caseViews.length,galleryFilters:result.galleryFilters,errors:result.errors,requestsFailed:result.requestsFailed},null,2));
}catch(error){result.fatal=String(error?.stack||error);save();console.error(error);process.exitCode=1;}finally{if(browser)await browser.close();}})();
