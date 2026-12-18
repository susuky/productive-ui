import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
const phase=process.argv[2]||'after';
const root=resolve('docs'),out=resolve(process.env.VERIFY_OUTPUT_DIR||'.artifacts','discoverability',phase);
await mkdir(out,{recursive:true});
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try {let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!path.startsWith(root+'/')&&path!==root){res.writeHead(403).end();return;}if((await stat(path)).isDirectory())path=resolve(path,'index.html');res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch{res.writeHead(404).end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chromium',headless:true});
const expected='npx skills add "susuky/productive-ui#skill" --skill productive-ui';
const result={observedAt:new Date().toISOString(),phase,browser:browser.version(),home:[],pages:[],failures:[]};
function check(condition,message){if(!condition)result.failures.push(message);}
try{
 for(const [width,height]of[[1440,1000],[390,844],[320,780]]){
  const context=await browser.newContext({viewport:{width,height},permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();await page.goto(origin+'/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  const item=await page.evaluate(()=>{
   const kicker=document.querySelector('.hero-kicker'),command=document.querySelector('#install-command'),pre=command.closest('pre');
   const r=kicker.getBoundingClientRect();
   return {title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href??null,kicker:kicker.textContent.trim(),kickerRect:{width:r.width,height:r.height},overflow:document.documentElement.scrollWidth>innerWidth,command:command.textContent,commandOverflow:pre.scrollWidth>pre.clientWidth,tokens:[...command.querySelectorAll('.command-token')].map(n=>({text:n.textContent,rects:n.getClientRects().length,width:n.getBoundingClientRect().width})),mend:[...document.querySelectorAll('.real-products-grid>a')].find(a=>a.textContent.includes('MEND'))?.getAttribute('href')};
  });item.viewport={width,height};
  item.commandEndVisible=await page.locator('#install-command').evaluate(code=>{const pre=code.closest('pre');pre.scrollLeft=pre.scrollWidth;const last=code.lastElementChild.getBoundingClientRect(),box=pre.getBoundingClientRect();const readable=last.right<=box.right+1&&last.left>=box.left-1;pre.scrollLeft=0;return readable;});
  await page.screenshot({path:resolve(out,'home-'+width+'.jpg'),type:'jpeg',quality:85});
  await page.locator('.hero-install').screenshot({path:resolve(out,'install-'+width+'.png')});
  await page.getByRole('button',{name:'Copy installation command',exact:true}).click();item.clipboard=await page.evaluate(()=>navigator.clipboard.readText());item.copyStatus=await page.locator('#copy-status').textContent();
  if(phase!=='before'&&width===1440)check(!item.commandOverflow,'Home desktop: entire install command visible without scrolling');
  check(item.clipboard===expected,'Home '+width+': exact install clipboard');
  if(phase!=='before'){check(!item.overflow,'Home '+width+': document overflow');check(item.commandEndVisible,'Home '+width+': complete single-line command can be read');check(item.tokens.length===6&&item.tokens.every(t=>t.rects===1),'Home '+width+': unbroken command tokens');check(item.mend==='apps/mend/','Home '+width+': latest completed MEND link');}
  check(await page.locator('header a[href="work/"]').isVisible(),'Home '+width+': product collection visible in navigation');
  if(width===320){
   const install=page.locator('.header-install'),before=await install.boundingBox();
   await install.click();
   await install.filter({hasText:'Copied'}).waitFor();
   check((await install.boundingBox()).y===before.y,'Home: mobile install feedback keeps the header on one line');
  }
  for(const [key,href] of [['atlas','cases/training-atlas/'],['kanso','cases/kanso/'],['kanso-overview','cases/kanso/'],['recall','apps/recall/']]){
   await page.locator('.product-tabs [data-product="'+key+'"]').click();
   await page.locator('#stage-image').evaluate(img=>img.decode());
   check(await page.locator('#stage-link').getAttribute('href')===href,'Home '+width+': '+key+' destination');
   await page.reload({waitUntil:'load'});
   check(await page.locator('.product-tabs [aria-pressed="true"]').getAttribute('data-product')===key,'Home '+width+': '+key+' preserved');
  }
  await page.locator('header a[href="work/"]').click();await page.getByRole('link',{name:'Scope Open app',exact:true}).click();check(new URL(page.url()).pathname==='/apps/scope/','Home '+width+': navigate through Work to usable Scope');
  result.home.push(item);await context.close();
 }
 if(phase!=='before'){
  const sitemap=await readFile(resolve(root,'sitemap.xml'),'utf8');
  const paths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>new URL(url).pathname.replace(/^\/productive-ui(?=\/)/,''));
  check(paths.length>0,'Sitemap: maintained pages available for inspection');
  const context=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  for(const path of paths){
   const page=await context.newPage();const response=await page.goto(origin+path,{waitUntil:'networkidle'});
   const entry=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.getAttribute('href'),og:document.querySelector('meta[property="og:url"]')?.content,schemas:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)),textLength:document.body.innerText.length,overflow:document.documentElement.scrollWidth>innerWidth,links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))}));entry.path=path;entry.status=response.status();
   check(entry.status===200,path+': HTTP200');check(entry.canonical==='https://susuky.github.io/productive-ui'+path,path+': canonical URL');check(Boolean(entry.description),path+': description');check(entry.og===entry.canonical,path+': social canonical');
   if(['/about/','/install/','/evidence/','/compare/','/work/','/ui-design-skill/','/studies/current-input/','/studies/editable-diagram/','/studies/figma-handoff/','/studies/plain-brief-native/'].includes(path)){check(entry.textLength>500,path+': server-readable content');check(!entry.overflow,path+': mobile overflow');await page.screenshot({path:resolve(out,path.split('/').filter(Boolean).join('-')+'-390.jpg'),type:'jpeg',quality:85,fullPage:true});}
   if(path==='/apps/recall/'){
    await page.locator('details summary').last().click();
    check(await page.locator('details[open]').innerText().then(text=>text.includes('林間空地')),'Recall: reveal a translation without JavaScript');
   }
   if(path==='/apps/cue-desk/'){
    check(await page.locator('button:visible,input:visible').count()===0,'Cue Desk: hide unavailable editing controls');
    const pending=page.waitForEvent('download');
    await page.locator('[download]').click();
    const template=await readFile(await (await pending).path(),'utf8');
    check(template.includes('負責人')&&template.includes('下一步'),'Cue Desk: download a usable handoff without JavaScript');
   }
   result.pages.push(entry);await page.close();
  }await context.close();

  const catalog=JSON.parse(await readFile(resolve(root,'work/catalog.json'),'utf8')).projects;
  const visibleCards=page=>page.locator('.work-card:visible').count();
  const early=await browser.newPage({viewport:{width:390,height:640}});
  let resume;
  const delayed=new Promise(resolve=>{resume=resolve});
  await early.route('**/work.js',async route=>{await delayed;await route.continue()},{times:1});
  await early.goto(origin+'/work/',{waitUntil:'commit'});
  await early.locator('#project-search').fill('報價');
  resume();
  await early.waitForLoadState('load');
  check(new URL(early.url()).searchParams.get('q')==='報價','Work: preserve input before the deferred script loads');
  check((await early.locator('.work-card:visible h2').allTextContents()).join('|')==='Scope|留白 Frame Studio|Plan Foundry','Work: show both matching products');
  await early.close();
  for(const [width,height] of [[1440,1000],[390,844],[320,780]]){
   const wc=await browser.newContext({viewport:{width,height}});const wp=await wc.newPage();
   await wp.goto(origin+'/work/',{waitUntil:'networkidle'});
   check(await visibleCards(wp)===catalog.length,'Work '+width+': all catalog entries');
   check(await wp.locator('.work-details a[aria-label^="Source for "]').count()===catalog.length,'Work '+width+': source for every entry');
   const filter=async (value,selector='#project-type')=>{if(!await wp.locator(selector).isVisible())await wp.locator('.work-filters>summary').click();await wp.locator(selector).selectOption(value);};
   await filter('browser');check(await visibleCards(wp)===catalog.filter(p=>p.access==='browser').length,'Work '+width+': usable filter');
   await filter('case');check(await visibleCards(wp)===catalog.filter(p=>p.access==='case').length,'Work '+width+': case filter');
   await wp.goBack();check(new URL(wp.url()).searchParams.get('type')==='browser','Work '+width+': previous filter URL');
   check(await visibleCards(wp)===catalog.filter(p=>p.access==='browser').length,'Work '+width+': previous filter restored');
   await wp.locator('#project-search').fill('scope');check(await visibleCards(wp)===1,'Work '+width+': scope search');
   await wp.reload({waitUntil:'networkidle'});check(await visibleCards(wp)===1&&await wp.locator('#project-search').inputValue()==='scope','Work '+width+': search URL reload');
   for(const query of ['proposal app','client proposals','接案提案']){
    await wp.locator('#project-search').fill(query);
    check((await wp.locator('.work-card:visible h2').allTextContents()).join()==='Scope','Work '+width+': '+query);
   }
   for(const query of ['flashcards','間隔複習']){
    await wp.locator('#project-search').fill(query);
    check((await wp.locator('.work-card:visible h2').allTextContents()).join()==='Recall','Work '+width+': '+query);
   }
   await wp.locator('#project-search').fill('珠織');
   check((await wp.locator('.work-card:visible h2').allTextContents()).join()==='Loomlet','Work '+width+': bead loom');
   await wp.locator('#project-search').fill('no-such-product-000');check(await wp.locator('#work-empty').isVisible(),'Work '+width+': empty recovery visible');
   await wp.locator('#reset-projects').click();check(await visibleCards(wp)===catalog.length,'Work '+width+': reset restores entries');
   check(await wp.evaluate(()=>document.activeElement.id==='project-search'),'Work '+width+': reset returns keyboard focus');
   await filter('learn','#project-job');await filter('cards','#project-format');
    check((await wp.locator('.work-card:visible h2').allTextContents()).join()==='Recall','Work '+width+': combine task and interface type');
    await filter('all','#project-job');await filter('all','#project-format');
    const files=wp.locator('#stillwork .work-files');await files.locator('summary').click();
    const getting=wp.waitForEvent('download');await files.locator('a[download]').click();
    const example=JSON.parse(await readFile(await (await getting).path(),'utf8'));
    const original=JSON.parse(await readFile('scripts/fixtures/stillwork-workspace.json','utf8'));
    check(JSON.stringify(example)===JSON.stringify(original),'Work '+width+': download the complete original workspace');
    await wp.keyboard.press('Escape');check(!(await files.getAttribute('open')),'Work '+width+': Escape closes Files');
    check(await wp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Work '+width+': no overflow');
   await wp.screenshot({path:resolve(out,'work-'+width+'.jpg'),type:'jpeg',quality:85});
   if(width===1440){for(const item of catalog){const url=new URL(item.href,origin+'/work/').href;const response=await wc.request.get(url);check(response.status()===200,'Work entry: '+item.name);const img=await wc.request.get(new URL(item.image,origin+'/work/').href);check(img.status()===200,'Work image: '+item.name);}}
   for(const path of ['/ui-design-skill/','/evidence/','/compare/']){
    await wp.goto(origin+path,{waitUntil:'networkidle'});
    check(await wp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+width+': no overflow');
    if(path==='/compare/'&&width===1440){
     const trials=JSON.parse(await readFile(resolve(root,'arena/v08/results.json'),'utf8')).rows.flatMap(row=>row.trials).filter(t=>t.summary);
     const scores=await wp.locator('.trials a').evaluateAll(links=>links.map(a=>[new URL(a.href).searchParams.get('run'),Number(a.textContent)]));
     check(scores.length===trials.length&&trials.every(t=>scores.some(([id,passed])=>id===t.id&&passed===t.summary.passed)),'Compare: every score links to its matching original run');
    }
    if(width===320||width===1440)await wp.screenshot({path:resolve(out,path.split('/')[1]+'-'+width+'.jpg'),type:'jpeg',quality:85});
   }
   await wc.close();
  }

  const context2=await browser.newContext({viewport:{width:320,height:780},permissions:['clipboard-read','clipboard-write']});const page=await context2.newPage();await page.goto(origin+'/install/',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Copy installation command',exact:true}).click();result.installClipboard=await page.evaluate(()=>navigator.clipboard.readText());check(result.installClipboard===expected,'Install page: exact clipboard');check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Install page320: no overflow');await page.screenshot({path:resolve(out,'install-page-320.jpg'),type:'jpeg',quality:85});await context2.close();
 }
}finally{await browser.close();server.close();}
await writeFile(resolve(out,'render-checks.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({phase,home:result.home,pages:result.pages.map(({links,schemas,...p})=>p),failures:result.failures},null,2));if(result.failures.length)process.exitCode=1;
