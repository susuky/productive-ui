const {createServer}=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const root=path.resolve('.artifacts/pages-second-study'),out=path.resolve('.artifacts/joint-iteration/second-publication/browser-chromium');
 await fs.mkdir(out,{recursive:true});
 const failures=[],checks=[],startedAt=new Date().toISOString();
 const server=createServer(async(req,res)=>{
  let u=decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/productive-ui/,'');
  if(u.endsWith('/'))u+='index.html';
  const file=path.join(root,u);let data;try{data=await fs.readFile(file)}catch{return res.writeHead(404).end()}
  res.writeHead(200,{'content-type':({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream')}).end(data);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--disable-gpu']});
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<600}),p=await ctx.newPage();
  p.setDefaultNavigationTimeout(30000);p.on('pageerror',e=>failures.push({page:'study',width,error:e.message}));
  await p.goto(origin+'/arena/transfer-second-study.html');await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('h1').innerText(),'Revise, check, carry on');
  assert((await p.locator('body').innerText()).includes('The formal skill remains in use.'));
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  await p.screenshot({path:path.join(out,'study-'+width+'.jpg'),quality:90});
  checks.push({page:'transfer-second-study',width,height,decision:true,overflow:0});
  await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1440,height:900}});
 await ctx.route('https://raw.githubusercontent.com/susuky/productive-ui/main/docs/arena/images/**',async route=>{
  const u=new URL(route.request().url);const file=path.resolve('docs/arena/images',u.pathname.split('/docs/arena/images/')[1]);
  await route.fulfill({path:file});
 });
 const p=await ctx.newPage();p.setDefaultNavigationTimeout(30000);
 await p.goto(origin+'/arena/?view=results');await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.getByRole('link',{name:'Revision and handoff study',exact:true}).count(),1);
 const count=await p.evaluate(()=>window.ARENA_RESULTS.filter(r=>r.cohort==='skill-transfer-second-2026-12').length);assert.equal(count,36);
 await p.screenshot({path:path.join(out,'arena-results.jpg'),quality:85});
 checks.push({page:'arena-results',newRuns:count,archiveImageRoute:'Before push, existing build archive URLs are fulfilled from the exact repository image files for this local page check.'});
 await ctx.close();
 const records=JSON.parse(await fs.readFile('arena/transfer-second/identity-reveal.json','utf8'));
 for(const r of records){
  const ctx=await browser.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage();
  p.setDefaultNavigationTimeout(30000);const pageErrors=[];
  p.on('pageerror',e=>pageErrors.push(e.message));
  const response=await p.goto(origin+'/arena/candidates/transfer2-'+r.id+'/index.html');
  await p.waitForTimeout(250);assert.equal(response.status(),200,r.id);
  const body=await p.locator('body').innerText();assert(body.trim().length>10,r.id);
  checks.push({page:'transfer2-'+r.id,status:response.status(),textLength:body.length,pageErrors});
  if(pageErrors.length)failures.push({page:'transfer2-'+r.id,errors:pageErrors});
  await ctx.close();
 }
 const pctx=await browser.newContext(),pp=await pctx.newPage();
 await pp.goto(origin+'/studies/plain-brief-bookshop/refinement-18/');
 const meta=await pp.evaluate(()=>({canonical:document.querySelector('link[rel=canonical]')?.href,robots:[...document.querySelectorAll('meta[name=robots]')].map(x=>x.content),title:document.title,description:document.querySelector('meta[name=description]')?.content}));
 assert(meta.canonical?.includes('/studies/plain-brief-bookshop/refinement-18/'));assert(!meta.robots.some(x=>x.includes('noindex')));assert(meta.title.includes('PageEdge'));checks.push({page:'PageEdge',...meta});await pctx.close();
 await fs.writeFile(path.join(out,'result.json'),JSON.stringify({startedAt,endedAt:new Date().toISOString(),checks,failures},null,2)+'\n');
 console.log(JSON.stringify({checks:checks.length,failures}));assert.equal(failures.length,0);
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
