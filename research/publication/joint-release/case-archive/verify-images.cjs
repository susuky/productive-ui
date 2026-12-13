const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const root=process.cwd(),site=path.resolve('.artifacts/pages-case-archive'),out=path.resolve(process.env.CASE_ARCHIVE_OUTPUT||'.artifacts/joint-iteration/case-archive/targeted');
 await fs.mkdir(out,{recursive:true});
 const readCases=async file=>{let s=await fs.readFile(file,'utf8');return JSON.parse(s.slice(s.indexOf('[')).trim().replace(/;$/,''))};
 const original=await readCases('docs/cases/product-data.js'),published=await readCases(path.join(site,'cases/product-data.js'));
 const revision='4fb7f5859';
 const result={startedAt:new Date().toISOString(),revision,scope:'All 783 view image pairs and 21 product/viewport combinations; earlier full interaction checks remain in public-work.',images:[],views:[],pageErrors:[]};
 const server=http.createServer(async(req,res)=>{try{let pathname=decodeURIComponent(new URL(req.url,'http://local').pathname);if(pathname.endsWith('/'))pathname+='index.html';let file=path.join(site,pathname);let data=await fs.readFile(file);res.writeHead(200,{'content-type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream')}).end(data)}catch{res.writeHead(404).end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  assert.equal(published.length,original.length);
  const jobs=[];
  for(let i=0;i<original.length;i++){
   const source=original[i],product=published[i];assert.equal(product.id,source.id);assert.equal(product.views.length,source.views.length);
   for(let j=0;j<source.views.length;j++){
    const view=source.views[j],actual=product.views[j];assert.equal(actual.id,view.id);
    for(const phase of ['before','after']){
     const expected=view[phase].startsWith('products/')?'https://raw.githubusercontent.com/susuky/productive-ui/'+revision+'/docs/cases/'+view[phase]:new URL(view[phase],origin+'/cases/').href;
     const href=new URL(actual[phase],origin+'/cases/').href;assert.equal(href,expected);
     const dims=view[phase+'Dimensions']||view;jobs.push({product:product.id,view:view.id,phase,url:href,expectedWidth:dims.width,expectedHeight:dims.height});
    }
   }
  }
  assert.equal(jobs.length,1566);
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});result.browser=browser.version();
  const context=await browser.newContext({viewport:{width:1440,height:1000},hasTouch:true,reducedMotion:'reduce'});const page=await context.newPage();page.on('pageerror',e=>result.pageErrors.push(e.message));
  await page.goto(origin+'/cases/',{waitUntil:'domcontentloaded'});
  if(process.env.CASE_ARCHIVE_CHECK!=='views') result.images=await page.evaluate(async jobs=>{
   const answers=new Array(jobs.length);let cursor=0;
   await Promise.all(Array.from({length:6},async()=>{while(cursor<jobs.length){const index=cursor++,job=jobs[index];answers[index]=await new Promise(resolve=>{const image=new Image();let timer=setTimeout(()=>resolve({...job,error:'image timeout'}),30000);image.onload=()=>{clearTimeout(timer);resolve({...job,width:image.naturalWidth,height:image.naturalHeight,passed:image.naturalWidth===job.expectedWidth&&image.naturalHeight===job.expectedHeight})};image.onerror=()=>{clearTimeout(timer);resolve({...job,error:'image load failed',passed:false})};image.src=job.url})}}));return answers;
  },jobs);
  result.imageFailures=result.images.filter(i=>!i.passed);
  result.scope=process.env.CASE_ARCHIVE_CHECK==='views'?'21 product/viewport combinations, controls, reopening and visible brand image; full image results preserved in images/':result.scope;
  assert.equal(result.imageFailures.length,0,JSON.stringify(result.imageFailures.slice(0,8)));
  console.log('Decoded',result.images.length,'original images');
  for(const [width,height] of [[1440,1000],[390,844],[320,568]]){
   await page.setViewportSize({width,height});
   for(const product of original){
    const view=product.views[0];await page.goto(origin+'/cases/?case='+product.id+'&view='+encodeURIComponent(view.id)+'&mode=compare');
    await page.waitForFunction(()=>['before-image','after-image'].every(id=>{let i=document.getElementById(id);return i?.complete&&i.naturalWidth>0}));
    assert.equal(await page.locator('#product-select').inputValue(),product.id);assert.equal(await page.locator('#view-select').inputValue(),view.id);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    for(const mode of ['Before','After','Compare'])await page.locator('.product-modes').getByRole('button',{name:mode,exact:true}).click();
    await page.locator('.brand img').evaluate(i=>{if(!i.complete||!i.naturalWidth)throw new Error('Brand image did not decode')});
    await page.screenshot({path:path.join(out,product.id+'-'+width+'.jpg'),type:'jpeg',quality:75});
    await page.reload();await page.waitForFunction(()=>['before-image','after-image'].every(id=>{let i=document.getElementById(id);return i?.complete&&i.naturalWidth>0}));
    assert.equal(await page.locator('#view-select').inputValue(),view.id);assert.equal(new URL(page.url()).searchParams.get('mode'),'compare');
    result.views.push({product:product.id,view:view.id,width,height,modes:true,reopen:true,overflow:false});
   }
  }
  assert.equal(result.pageErrors.length,0);result.status='passed';
 }catch(error){result.status='failed';result.failure=String(error.stack||error);process.exitCode=1}
 finally{if(browser)await browser.close();await new Promise(r=>server.close(r));result.completedAt=new Date().toISOString();await fs.writeFile(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({status:result.status,images:result.images.length,views:result.views.length,failure:result.failure}));}
})();
