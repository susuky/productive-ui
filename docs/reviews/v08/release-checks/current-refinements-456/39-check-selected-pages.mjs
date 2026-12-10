import assert from 'node:assert/strict';
import { access, readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root=process.cwd();
const source=resolve(root,'.artifacts/current-refinements-456/scoped-source');
const output=resolve(root,'evidence/v08/release-checks/current-refinements-456/39-built-studies');
const base='http://127.0.0.1:30120/productive-ui/';
const publicBase='https://susuky.github.io/productive-ui/';
const {cases}=await import(pathToFileURL(resolve(source,'docs/cases/product-data.js')).href);
const results={observedAt:new Date().toISOString(),source:source.slice(root.length+1),built:'.artifacts/current-refinements-456/built-site/productive-ui',headed:true,display:':456',checks:[],pages:[],pageErrors:[],failedRequests:[],passed:false};
const normalText=new Map();
let browser;
await mkdir(output,{recursive:true});
const checkpoint=()=>writeFile(resolve(output,'results.json'),JSON.stringify(results,null,2)+'\n');
try {
  browser=await chromium.launch({channel:'chrome',headless:false,env:{...process.env,DISPLAY:':456'}});
  results.browser=browser.version();
  const sitemap=await readFile(resolve(source,'docs/sitemap.xml'),'utf8');
  for(const javaScriptEnabled of [true,false]) {
    const context=await browser.newContext({javaScriptEnabled,viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
    for(const product of cases.filter(p=>p.currentPublication?.study)) {
      const publication=product.currentPublication,study=publication.study;
      const desktop=product.views.find(v=>v.id===study.desktop),phone=product.views.find(v=>v.id===study.phone);
      const canonical=publicBase+'cases/'+study.slug+'/';
      assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'),canonical+' in sitemap');
      for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]) {
        const page=await context.newPage();
        await page.setViewportSize(viewport);
        const row={product:product.id,release:publication.release,javaScriptEnabled,viewport,route:'cases/'+study.slug+'/'};
        results.pages.push(row);
        page.on('pageerror',error=>results.pageErrors.push({route:row.route,width:viewport.width,javaScriptEnabled,message:error.message}));
        page.on('requestfailed',request=>results.failedRequests.push({route:row.route,url:request.url(),failure:request.failure()}));
        const response=await page.goto(base+row.route,{waitUntil:'networkidle'});
        assert.equal(response.status(),200);
        const raw=await response.text();
        assert.ok(raw.includes('<h1>')&&raw.includes('study-evidence')&&raw.includes(publication.release),'static document content');
        await page.evaluate(()=>document.fonts.ready);
        await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0));
        row.title=await page.title();
        assert.equal(await page.locator('h1').textContent(),study.headline);
        row.canonical=await page.locator('link[rel="canonical"]').getAttribute('href');
        assert.equal(row.canonical,canonical);
        row.robots=await page.locator('meta[name="robots"]').getAttribute('content');
        assert.ok(row.robots.includes('index')&&!row.robots.includes('noindex'));
        row.geometry=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
        assert.ok(row.geometry.document<=viewport.width+1&&row.geometry.body<=viewport.width+1,JSON.stringify(row.geometry));
        row.tableCells=await page.locator('.study-results th,.study-results td').evaluateAll(cells=>cells.map(cell=>{
          const bounds=cell.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(cell);
          const lines=[...range.getClientRects()];
          return {text:cell.textContent,cellLeft:bounds.left,cellRight:bounds.right,textLeft:Math.min(...lines.map(r=>r.left)),textRight:Math.max(...lines.map(r=>r.right))};
        }));
        assert.ok(row.tableCells.every(cell=>cell.textLeft>=cell.cellLeft-1&&cell.textRight<=cell.cellRight+1),'table text bounds '+JSON.stringify(row.tableCells.filter(cell=>cell.textRight>cell.cellRight+1)));
        row.image=await page.locator('.study-hero img').evaluate(img=>({src:img.currentSrc,width:img.naturalWidth,height:img.naturalHeight,alt:img.alt}));
        const frame=viewport.width<=600?phone:desktop;
        assert.equal(new URL(row.image.src).pathname,new URL('cases/'+frame.after,base).pathname);
        assert.deepEqual([row.image.width,row.image.height],[frame.width,frame.height]);
        assert.equal(row.image.alt,study.imageAlt);
        row.visibleCitations=await page.locator('.study-evidence a').evaluateAll(nodes=>nodes.map(a=>({label:a.textContent,href:a.getAttribute('href')})));
        const schema=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
        row.structuredCitations=schema.citation;
        assert.deepEqual(row.visibleCitations.map(x=>x.href),schema.citation,'visible/structured citations');
        assert.equal(schema.url,canonical);
        assert.equal(schema.primaryImageOfPage.url,publicBase+'cases/'+desktop.after);
        assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),schema.primaryImageOfPage.url);
        row.version=await page.locator('.study-version').textContent();
        assert.equal(row.version,'Application source: '+publication.release+'.');
        const body=await page.locator('.study-body').innerText();
        assert.ok(body.includes(publication.review),'source-specific review');
        const textKey=product.id+'-'+viewport.width;
        if(javaScriptEnabled) normalText.set(textKey,body);
        else assert.equal(body,normalText.get(textKey),'no-JavaScript readable content');
        row.citationTargets=[];
        for(const item of row.visibleCitations) {
          const url=new URL(item.href,base+row.route);
          if(url.origin===new URL(base).origin) {
            const target=await page.request.get(url.href);
            assert.equal(target.status(),200,'citation '+url.href);
            row.citationTargets.push({href:item.href,status:target.status()});
          } else {
            const prefixes=['https://github.com/susuky/productive-ui/blob/main/','https://github.com/susuky/productive-ui/tree/main/','https://raw.githubusercontent.com/susuky/productive-ui/main/'];
            const prefix=prefixes.find(prefix=>url.href.startsWith(prefix));
            if(prefix) {
              const path=decodeURIComponent(url.href.slice(prefix.length).split('#')[0].split('?')[0]);
              await access(resolve(source,path));row.citationTargets.push({href:item.href,selectedRepositoryPath:path});
            } else row.citationTargets.push({href:item.href,external:true});
          }
        }
        row.screenshot='evidence/v08/release-checks/current-refinements-456/39-built-studies/'+product.id+'-'+viewport.width+(javaScriptEnabled?'-headed':'-nojs')+'.png';
        await page.screenshot({path:resolve(root,row.screenshot),fullPage:true});
        row.passed=true;
        await checkpoint();
        console.log(JSON.stringify({product:product.id,release:publication.release,width:viewport.width,javaScriptEnabled,passed:true}));
        await page.close();
      }
    }
    await context.close();
  }
  const landing=JSON.parse(await readFile(resolve(root,'evidence/v08/release-checks/current-refinements-456/37-selected-landing.json'),'utf8'));
  results.homePages=[];results.legacyEntries=[];
  const expectedCommand='npx skills add "susuky/productive-ui#skill" --skill productive-ui';
  const defaultStage=landing.stages.atlas;
  const readyHome=page=>page.waitForFunction(()=>{const image=document.getElementById('stage-image');return image?.complete&&image.naturalWidth>0;});
  for(const javaScriptEnabled of [true,false]){
    const context=await browser.newContext({javaScriptEnabled,deviceScaleFactor:1,reducedMotion:'reduce'});
    if(javaScriptEnabled)await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(base).origin});
    for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
      const page=await context.newPage();await page.setViewportSize(viewport);
      page.on('pageerror',error=>results.pageErrors.push({route:'/',width:viewport.width,javaScriptEnabled,message:error.message}));
      page.on('requestfailed',request=>results.failedRequests.push({route:'/',url:request.url(),failure:request.failure()}));
      const response=await page.goto(base,{waitUntil:'networkidle'});assert.equal(response.status(),200);
      const raw=await response.text();
      assert.ok(raw.includes('data-product="atlas"')&&raw.includes('src="'+defaultStage.image+'"'),'Actual selected image in initial HTML');
      await page.evaluate(()=>document.fonts.ready);await readyHome(page);
      const row={route:'/',javaScriptEnabled,viewport,defaultProduct:await page.locator('.product-stage').getAttribute('data-product'),sourceRelease:defaultStage.sourceRelease};
      assert.equal(row.defaultProduct,'atlas');
      row.image=await page.locator('#stage-image').evaluate(image=>({src:image.currentSrc,width:image.naturalWidth,height:image.naturalHeight,alt:image.alt}));
      const phone=viewport.width<=760,expectedImage=phone?defaultStage.mobileImage:defaultStage.image;
      assert.equal(new URL(row.image.src).pathname,new URL(expectedImage,base).pathname);
      assert.deepEqual([row.image.width,row.image.height],phone?[defaultStage.mobileWidth,defaultStage.mobileHeight]:[defaultStage.width,defaultStage.height]);
      row.canonical=await page.locator('link[rel="canonical"]').getAttribute('href');assert.equal(row.canonical,publicBase);
      row.robots=await page.locator('meta[name="robots"]').getAttribute('content');assert.ok(row.robots.includes('index')&&!row.robots.includes('noindex'));
      const schema=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      assert.equal(schema.image.url,publicBase+defaultStage.image);
      assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),schema.image.url);
      assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute('content'),schema.image.url);
      row.firstViewport=await page.evaluate(()=>{
        const bounds=selector=>{const el=document.querySelector(selector),r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};};
        const range=document.createRange();range.selectNodeContents(document.getElementById('install-command'));
        const lines=[...new Set([...range.getClientRects()].map(r=>Math.round(r.top)))];
        return {height:innerHeight,width:innerWidth,command:bounds('.hero-install .command-line'),proof:bounds('.hero-proof'),installTextLines:lines.length,commandText:document.getElementById('install-command').textContent,proofText:document.querySelector('.hero-proof').textContent,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth};
      });
      assert.equal(row.firstViewport.commandText,expectedCommand);
      assert.equal(row.firstViewport.installTextLines,1,'One visible install line');
      assert.ok(row.firstViewport.proofText.includes('3 → 7')&&row.firstViewport.proofText.includes('Recorded inbox'));
      for(const target of ['command','proof'])assert.ok(row.firstViewport[target].top>=0&&row.firstViewport[target].bottom<=viewport.height+1,target+' is in the first viewport');
      assert.ok(row.firstViewport.documentWidth<=viewport.width+1&&row.firstViewport.bodyWidth<=viewport.width+1,'No page-level horizontal overflow');
      row.screenshot='evidence/v08/release-checks/current-refinements-456/39-built-studies/home-'+viewport.width+(javaScriptEnabled?'-headed':'-nojs')+'.png';
      await page.screenshot({path:resolve(root,row.screenshot),fullPage:false});
      if(javaScriptEnabled){
        await page.locator('.hero-install button[data-copy]').click();
        await page.waitForFunction(()=>document.querySelector('#copy-status').textContent==='Copied to clipboard.');
        row.copiedCommand=await page.evaluate(()=>navigator.clipboard.readText());assert.equal(row.copiedCommand,expectedCommand);
        row.stages=[];
        for(const [name,stage] of Object.entries(landing.stages)){
          await page.locator('.product-tabs button[data-product="'+name+'"]').click();await readyHome(page);
          assert.equal(await page.locator('.product-stage').getAttribute('data-product'),name);
          assert.equal(await page.locator('.product-tabs button[aria-pressed="true"]').getAttribute('data-product'),name);
          assert.equal(await page.locator('#stage-link').getAttribute('href'),stage.href);
          const image=await page.locator('#stage-image').evaluate(image=>({src:image.currentSrc,width:image.naturalWidth,height:image.naturalHeight}));
          assert.equal(new URL(image.src).pathname,new URL(phone?stage.mobileImage:stage.image,base).pathname);
          assert.deepEqual([image.width,image.height],phone?[stage.mobileWidth,stage.mobileHeight]:[stage.width,stage.height]);
          row.stages.push({name,sourceRelease:stage.sourceRelease,image});
          if((viewport.width===390&&name==='kanso')||(viewport.width===320&&name==='kanso-overview'))await page.screenshot({path:resolve(output,'home-'+viewport.width+'-'+name+'.png'),fullPage:false});
        }
        if(viewport.width===1440){
          for(const [name,image,href] of [
            ['margin','assets/margin-v08-feature.jpg','studies/margin/'],
            ['festival','studies/festival/assets/everyday.svg','studies/festival/'],
            ['stillwork','assets/stillwork-v08-feature.jpg','demo/?scene=inbox&mode=after']
          ]){
            await page.goto(base+'?work='+name,{waitUntil:'networkidle'});await readyHome(page);
            assert.equal(await page.locator('.product-stage').getAttribute('data-product'),name);
            assert.equal(await page.locator('#stage-link').getAttribute('href'),href);
            const actual=await page.locator('#stage-image').evaluate(image=>image.currentSrc);
            assert.equal(new URL(actual).pathname,new URL(image,base).pathname);
            results.legacyEntries.push({name,image:actual,href,passed:true});
          }
        }
      }
      row.passed=true;results.homePages.push(row);await checkpoint();await page.close();
    }
    await context.close();
  }
  assert.equal(results.pageErrors.length,0);
  assert.equal(results.failedRequests.length,0);
  results.checks=['Actual headed Chrome on X456','Built Pages under production /productive-ui/ prefix','JavaScript enabled and disabled at 1440/390/320','Static title, review and source release','Canonical, sitemap, indexable robots and current image','Visible evidence equals structured citations and selected targets exist','No horizontal overflow; responsive images load at exact native dimensions','No page errors or failed browser requests'];
  results.checks.push('Every study-table text line stays within its own cell at all tested widths.','Selected home images match initial HTML, initialized JavaScript, Open Graph and structured image.','The cited metric and one-line copyable install command fit the first viewport at 1440/390/320.','All three current image stages and retained explicit legacy work URLs operate.');
  results.passed=true;
} catch(error) {
  results.failure={message:error.message,stack:error.stack};
  process.exitCode=1;
  console.error(error);
} finally {
  if(browser) await browser.close();
  results.finishedAt=new Date().toISOString();
  await checkpoint();
}
