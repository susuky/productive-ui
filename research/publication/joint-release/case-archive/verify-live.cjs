const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const revision='f7205c2e2b0a597d02d4397ae769b8fdf5b838bf';
const base='https://susuky.github.io/productive-ui/';
const out=path.resolve('research/publication/joint-release/case-archive/live');
const parse=s=>JSON.parse(s.slice(s.indexOf('[')).trim().replace(/;$/,''));
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const result={startedAt:new Date().toISOString(),revision,base,metadata:[],views:[],pageErrors:[]};let browser;
 try{
  const original=parse(await fs.readFile('docs/cases/product-data.js','utf8'));
  const response=await fetch(base+'cases/product-data.js');assert.equal(response.status,200);
  const published=parse(await response.text());assert.equal(published.length,original.length);
  for(let i=0;i<original.length;i++){
   const source=original[i],product=published[i];assert.equal(product.id,source.id);assert.equal(product.views.length,source.views.length);
   for(let j=0;j<source.views.length;j++) for(const phase of ['before','after']){
    const view=source.views[j],current=product.views[j];assert.equal(current.id,view.id);
    const expected=view[phase].startsWith('products/')?'https://raw.githubusercontent.com/susuky/productive-ui/'+revision+'/docs/cases/'+view[phase]:new URL(view[phase],base+'cases/').href;
    const actual=new URL(current[phase],base+'cases/').href;assert.equal(actual,expected);
    result.metadata.push({product:product.id,view:view.id,phase,url:actual,correct:true});
   }
  }
  assert.equal(result.metadata.length,1566);
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});result.browser=browser.version();
  const context=await browser.newContext({viewport:{width:1440,height:900},hasTouch:true,reducedMotion:'reduce'});const page=await context.newPage();page.on('pageerror',e=>result.pageErrors.push(e.message));
  for(const [width,height] of [[1440,900],[390,844],[320,568]]){
   await page.setViewportSize({width,height});
   for(const product of original){
    const view=product.views[0];const route=base+'cases/?case='+product.id+'&view='+encodeURIComponent(view.id)+'&mode=compare';
    const doc=await page.goto(route,{waitUntil:'domcontentloaded'});assert.equal(doc.status(),200);
    await page.waitForFunction(()=>['#before-image','#after-image','.brand img'].every(sel=>{const i=document.querySelector(sel);return i&&i.complete&&i.naturalWidth>0}));
    assert.equal(await page.locator('#product-select').inputValue(),product.id);assert.equal(await page.locator('#view-select').inputValue(),view.id);
    const images=await page.locator('#before-image,#after-image').evaluateAll(imgs=>imgs.map(i=>({url:i.src,width:i.naturalWidth,height:i.naturalHeight})));
    for(const [n,phase] of ['before','after'].entries()){
     const expected=result.metadata.find(i=>i.product===product.id&&i.view===view.id&&i.phase===phase);assert.equal(images[n].url,expected.url);
     const dims=view[phase+'Dimensions']||view;assert.equal(images[n].width,dims.width);assert.equal(images[n].height,dims.height);
     assert.equal(await page.locator('#'+phase+'-link').evaluate(a=>a.href),expected.url);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    for(const mode of ['Before','After','Compare'])await page.locator('.product-modes').getByRole('button',{name:mode,exact:true}).click();
    await page.screenshot({path:path.join(out,product.id+'-'+width+'.jpg'),type:'jpeg',quality:75});
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>['before-image','after-image'].every(id=>{const i=document.getElementById(id);return i&&i.complete&&i.naturalWidth>0}));
    assert.equal(await page.locator('#view-select').inputValue(),view.id);assert.equal(new URL(page.url()).searchParams.get('mode'),'compare');
    result.views.push({product:product.id,view:view.id,width,height,route,images,modes:true,reopen:true,brandImage:true,overflow:false});
   }
  }
  assert.equal(result.pageErrors.length,0);result.status='passed';
 }catch(e){result.status='failed';result.failure=String(e.stack||e);process.exitCode=1}
 finally{if(browser)await browser.close();result.completedAt=new Date().toISOString();await fs.writeFile(path.join(out,'result.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({status:result.status,metadata:result.metadata.length,views:result.views.length,failure:result.failure}));}
})();
