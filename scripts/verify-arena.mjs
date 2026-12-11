import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {resolve,relative,extname,sep} from 'node:path';
import {chromium} from 'playwright';

const root=resolve('docs');
const reports=[];
for(const f of await readdir(resolve(root,'arena/runs'))){if(f.endsWith('.json')){const r=JSON.parse(await readFile(resolve(root,'arena/runs',f),'utf8'));if(r.published)reports.push(r)}}
assert.ok(reports.length>=4,'The published pilot must include its fixture and three arms');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.md':'text/plain'};
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const file=resolve(root,'.'+p+(p.endsWith('/')?'index.html':''));const rel=relative(root,file);if(rel==='..'||rel.startsWith('..'+sep)){res.writeHead(403);res.end();return}res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.writeHead(404);res.end()}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--disable-dev-shm-usage']});
const result={generatedAt:new Date().toISOString(),browser:browser.version(),checks:[],consoleErrors:[]};
async function check(name,fn){try{await fn();result.checks.push({name,status:'passed'});console.log('PASS '+name)}catch(e){result.checks.push({name,status:'failed',detail:e.message});console.log('FAIL '+name+': '+e.message)}}
async function pageAt(viewport){const context=await browser.newContext({viewport,acceptDownloads:true});const page=await context.newPage();page.on('pageerror',e=>result.consoleErrors.push(e.message));return {page,context}}
async function contents(download){let value='';for await(const chunk of await download.createReadStream())value+=chunk.toString('utf8');return value}
try{
 await check('Published report works offline and renders every real run',async()=>{
  const {page,context}=await pageAt({width:1440,height:900});
  try{
   await page.goto('file://'+resolve(root,'arena/index.html'));
   assert.equal(await page.locator('#run-select option').count(),reports.length);
   for(let i=0;i<reports.length;i++){await page.locator('#run-select').selectOption(String(i));assert.ok(await page.locator('.score strong').innerText());assert.ok(await page.locator('.run-setup').count());await page.waitForFunction(()=>[...document.querySelectorAll('.shots img')].every(i=>i.complete&&i.naturalWidth>0))}
   const pending=page.waitForEvent('download');await page.locator('#download').click();const exported=JSON.parse(await contents(await pending));assert.equal(exported.length,reports.length);
  }finally{await context.close()}
 });
 await check('Arena and case remain usable across desktop and short phones',async()=>{
  for(const viewport of [{width:1440,height:900},{width:390,height:640},{width:320,height:568},{width:390,height:480}]){
   const {page,context}=await pageAt(viewport);
   try{
    for(const path of ['/arena/','/cases/codex-fleet.html']){
     await page.goto(base+path);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' horizontal overflow');
     if(path.includes('codex-fleet')){
      assert.ok(await page.getByRole('link',{name:'Arena',exact:true}).isVisible(),'Arena navigation on phone');
      for(const view of ['desktop','mobile','short-mobile']){
       await page.locator('[data-view="'+view+'"]').click();
       await page.waitForFunction(()=>[...document.querySelectorAll('.case-shots img')].every(i=>i.complete&&i.naturalWidth>0));
       assert.ok((await page.locator('#after-image').getAttribute('src')).includes(view));
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      }
     }
    }
   }finally{await context.close()}
  }
 });
 await check('Blind review matches experimental conditions, includes failed gates, and records state and vote',async()=>{
  const {page,context}=await pageAt({width:1440,height:900});
  try{
   const inputs=reports.filter(r=>r.kind==='agent-evaluation'&&r.evaluatorRevision==='queue-v1.4.5').slice(0,2);
   assert.equal(inputs.length,2);
   // Isolated component fixtures; never written to the public run data.
   let data=inputs.map((r,i)=>({...r,evaluatorRevision:'different-'+i,summary:{passed:10,failed:1,total:11}}));
   await page.route('**/data.js',route=>route.fulfill({contentType:'text/javascript',body:'window.ARENA_RESULTS = '+JSON.stringify(data)}));
   await page.goto(base+'/arena/');await page.locator('#blind-tab').click();
   assert.ok(await page.locator('#vote-controls').isHidden());assert.equal(await page.locator('#pair img').count(),0);
   data=inputs.map(r=>({...r,summary:{passed:10,failed:1,total:11}}));
   await page.reload();await page.locator('#blind-tab').click();assert.equal(await page.locator('#pair img').count(),2);
   assert.ok(await page.locator('#reveal').isDisabled());
   await page.locator('#blind-viewport').selectOption('mobile');
   assert.equal(await page.locator('#pair img').evaluateAll(images=>images.every(i=>i.src.includes('-mobile.png'))),true);
   await page.locator('[data-vote="task"][data-choice="tie"]').click();await page.locator('[data-vote="craft"][data-choice="a"]').click();await page.locator('#reveal').click();
   assert.match(await page.locator('#blind-status').innerText(),/Vote saved/);
   const pending=page.waitForEvent('download');await page.locator('#export-votes').click();const votes=JSON.parse(await contents(await pending));assert.equal(votes.length,1);assert.equal(votes[0].viewport,'mobile');assert.equal(votes[0].taskPreference,'tie');assert.equal(votes[0].state,'entry');assert.match(await page.locator('#blind-status').innerText(),/10\/11 task checks/);await page.locator('#blind-state').selectOption('active');assert.equal(await page.locator('#pair img').count(),2);
  }finally{await context.close()}
 });
 await check('Report and case have no uncaught application errors',()=>assert.deepEqual(result.consoleErrors,[]));
}finally{
 const output=resolve(process.env.VERIFY_OUTPUT_DIR||'docs/arena');await mkdir(output,{recursive:true});await writeFile(resolve(output,'report-checks.json'),JSON.stringify(result,null,2)+'\n');await browser.close();await new Promise(ok=>server.close(ok));
}
console.log(JSON.stringify({passed:result.checks.filter(c=>c.status==='passed').length,failed:result.checks.filter(c=>c.status==='failed').length}));
process.exitCode=result.checks.some(c=>c.status==='failed')?1:0;
