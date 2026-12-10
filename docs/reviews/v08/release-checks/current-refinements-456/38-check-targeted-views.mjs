import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {cases} from '../../../../../docs/cases/product-data.js';
const root=process.cwd(),queuePath=process.argv[2]||'docs/reviews/v08/release-checks/current-refinements-456/TARGETED-VIEWS-THROUGH-471.json';
const tag=process.argv[3]||'38';assert.match(tag,/^\d+$/);
const output=resolve(root,'evidence/v08/release-checks/current-refinements-456/'+tag+'-targeted-viewer');
const base='http://127.0.0.1:30120/productive-ui/';
const queue=JSON.parse(await fs.readFile(queuePath,'utf8'));assert.equal(queue.views.length,queue.count);
assert.equal(new Set(queue.views.map(v=>v.view)).size,queue.count);
const targets=queue.views.map(item=>{
 const product=cases.find(p=>p.id===item.case),view=product?.views.find(v=>v.id===item.view);
 assert.ok(product&&view,'Missing integrated target '+item.case+'/'+item.view);
 const publication=[product.currentPublication,...(product.publicationHistory||[])].find(p=>p?.viewIds?.includes(view.id));
 assert.ok(publication,'Missing exact source association '+view.id);
 if(item.release)assert.equal(publication.release,item.release);
 return {product,view,publication};
});
const selectedScreenshots=new Set(['atlas463-a-active-1440','atlas463-b-active-390','kanso461-structured-320','atlas467-active-1440','atlas467-plans-320','kanso466-structured-390']);
for(const product of cases.filter(p=>p.currentPublication?.study))for(const key of ['desktop','phone'])selectedScreenshots.add(product.currentPublication.study[key]);
const results={observedAt:new Date().toISOString(),headed:true,display:':456',queuePath,baseline:queue.baseline,scope:'Only the '+queue.count+' explicitly queued new views plus current default entries',views:[],pageErrors:[],passed:false};
let browser,page;
await fs.mkdir(output,{recursive:true});
const save=()=>fs.writeFile(resolve(output,'results.json'),JSON.stringify(results,null,2)+'\n');
async function ready(){await page.waitForFunction(()=>['before-image','after-image'].every(id=>{const im=document.getElementById(id);return im&&im.complete&&im.naturalWidth>0}));}
try{
  browser=await chromium.launch({channel:'chrome',headless:false,env:{...process.env,DISPLAY:':456'}});
  results.browser=browser.version();
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:'reduce'});
  page=await context.newPage();page.on('pageerror',error=>results.pageErrors.push(error.message));page.setDefaultTimeout(10000);
  for(const {product,view,publication} of targets){
    const width=view.width;await page.setViewportSize({width,height:view.height});
    const response=await page.goto(base+'cases/?case='+product.id+'&view='+view.id+'&mode=compare');assert.equal(response.status(),200);await ready();
    assert.equal(await page.locator('#product-select').inputValue(),product.id);
    assert.equal(await page.locator('#view-select').inputValue(),view.id);
    assert.equal(await page.locator('#view-select option').count(),product.views.length);
    assert.equal(await page.locator('#product-task').textContent(),publication.task);
    assert.equal(await page.locator('#review-verdict').textContent(),publication.review);
    assert.equal(await page.locator('#iteration').textContent(),publication.iteration);assert.equal(await page.locator('#method').textContent(),publication.method);assert.deepEqual(await page.locator('#checks li').allTextContents(),publication.checks);
    const images=await page.locator('#product-shots img').evaluateAll(nodes=>nodes.map(im=>({src:im.currentSrc,width:im.naturalWidth,height:im.naturalHeight})));
    for(let i=0;i<2;i++){assert.equal(new URL(images[i].src).pathname,new URL('cases/'+view[i===0?'before':'after'],base).pathname);assert.deepEqual([images[i].width,images[i].height],[view.width,view.height]);}
    for(const mode of ['before','after','compare']){
      await page.locator('.product-modes').getByRole('button',{name:mode[0].toUpperCase()+mode.slice(1),exact:true}).click();
      assert.equal(await page.locator('.product-modes button[aria-pressed="true"]').getAttribute('data-mode'),mode);
      for(const phase of ['before','after'])assert.equal(await page.locator('figure[data-phase="'+phase+'"]').isVisible(),mode==='compare'||mode===phase);
    }
    await page.reload();await ready();assert.equal(await page.locator('#view-select').inputValue(),view.id);assert.equal(new URL(page.url()).searchParams.get('mode'),'compare');
    await page.locator('.product-method summary').click();
    const links=await page.locator('#evidence-links a').evaluateAll(nodes=>nodes.map(a=>({label:a.textContent,href:a.href})));
    assert.deepEqual(links,publication.evidence.map(({label,href})=>({label,href:new URL(href,base+'cases/').href})));
    const reportURL=await page.locator('#report-link').getAttribute('href');
    assert.ok(reportURL.endsWith('/'+publication.report));await fs.access(resolve(root,'.artifacts/current-refinements-456/scoped-source/docs/cases',publication.report));const localReportURL=new URL(publication.report,base+'cases/').href;assert.equal((await page.request.get(localReportURL)).status(),200);
    const geometry=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
    assert.ok(geometry.scroll<=geometry.client+1&&geometry.body<=geometry.client+1,JSON.stringify(geometry));
    const record={product:product.id,view:view.id,publication:publication.release,review:publication.review,viewport:width,images,report:reportURL,evidence:links,geometry,passed:true};
    if(selectedScreenshots.has(view.id)){record.screenshot=view.id+'.png';await page.screenshot({path:resolve(output,record.screenshot),fullPage:true});}
    results.views.push(record);await save();
  }
  results.currentDefaults=[];
  for(const product of cases.filter(p=>p.currentPublication?.defaultViews)){
    await page.setViewportSize({width:1440,height:900});await page.goto(base+'cases/?case='+product.id);await ready();
    const selected=await page.locator('#view-select').inputValue();assert.equal(selected,product.currentPublication.defaultViews.desktop);
    assert.equal(await page.locator('#review-verdict').textContent(),product.currentPublication.review);
    results.currentDefaults.push({case:product.id,view:selected,release:product.currentPublication.release});
  }
  assert.equal(results.pageErrors.length,0);results.totalViewsInData=cases.reduce((sum,p)=>sum+p.views.length,0);results.passed=true;
}catch(error){results.failure={message:error.message,stack:error.stack};if(page)await page.screenshot({path:resolve(output,'first-failure.png'),fullPage:true}).catch(()=>{});process.exitCode=1;console.error(error);}
finally{if(browser)await browser.close();results.finishedAt=new Date().toISOString();await save();console.log(JSON.stringify({newViews:results.views.length,totalViews:results.totalViewsInData,passed:results.passed,failure:results.failure?.message}));}
