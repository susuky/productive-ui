import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {resolve,relative,extname,sep} from 'node:path';
import {chromium} from 'playwright';

const root=resolve('docs');
const output=resolve(process.env.VERIFY_OUTPUT_DIR||'.artifacts/arena-check');await mkdir(output,{recursive:true});
const reports=[];
for(const f of await readdir(resolve(root,'arena/runs'))){if(f.endsWith('.json')){const r=JSON.parse(await readFile(resolve(root,'arena/runs',f),'utf8'));if(r.published)reports.push(r)}}
const batch=JSON.parse(await readFile(resolve(root,'arena/v08/results.json'),'utf8'));
const originals=JSON.parse(await readFile(resolve(root,'arena/v08/batch.json'),'utf8')).runs;
const unrendered=batch.rows.flatMap(r=>r.trials.filter(t=>!t.summary)).filter(t=>!reports.some(r=>r.id===t.id));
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
   await page.locator('#runs-tab').click();
   assert.equal(await page.locator('#run-select option').count(),reports.length+unrendered.length);
   for(let i=0;i<reports.length;i++){await page.locator('#run-select').selectOption(String(i));assert.ok(await page.locator('.score strong').innerText());assert.ok(await page.locator('.run-setup').count());await page.waitForFunction(()=>[...document.querySelectorAll('.shots img')].every(i=>i.complete&&i.naturalWidth>0))}
   const pending=page.waitForEvent('download');await page.locator('#download').click();const exported=JSON.parse(await contents(await pending));assert.equal(exported.length,reports.length+unrendered.length);assert.equal(exported.filter(r=>r.status==='dependency-unavailable').length,3);
   for(const attempt of exported.filter(r=>r.status==='dependency-unavailable')){
    const source=originals.find(r=>r.id===attempt.id);
    for(const key of ['model','skillRevision','budget'])assert.deepEqual(attempt[key],source[key]);
    const generation=JSON.parse(await readFile(resolve(root,'arena/v08/'+attempt.id+'-generation.json'),'utf8'));
    assert.equal(attempt.completedAt,generation.completedAt);
    assert.equal(attempt.summary,null);
   }
  }finally{await context.close()}
 });
 await check('Arena and case remain usable across desktop and short phones',async()=>{
  for(const viewport of [{width:1440,height:900},{width:390,height:640},{width:320,height:568},{width:390,height:480}]){
   const {page,context}=await pageAt(viewport);
   try{
    for(const path of ['/arena/','/cases/codex-fleet.html']){
     await page.goto(base+path);
     if(path==='/arena/'){
      if(viewport.width===1440||viewport.width===390&&viewport.height===640)await page.screenshot({path:resolve(output,'skills-'+viewport.width+'.png')});
      for(const button of ['#skills-tab','#runs-tab','#conditions-tab','#blind-tab']){await page.locator(button).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Arena view '+button+' overflow at '+viewport.width)}
     }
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
   const inputs=[...new Map(reports.filter(r=>r.kind==='agent-evaluation'&&r.evaluatorRevision==='queue-v1.4.5').map(r=>[r.arm,r])).values()].slice(0,2);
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
   assert.match(await page.locator('#blind-status').innerText(),/10\/11 task checks/);
   assert.equal(await page.locator('[data-vote]:enabled').count(),0);
   await page.locator('#blind-state').selectOption('active');
   await page.locator('#blind-viewport').selectOption('desktop');
   assert.equal(await page.locator('#pair img').count(),2);
   assert.equal(await page.locator('[data-vote]:enabled, #reveal:enabled').count(),0);
   await page.locator('#shuffle').click();
   assert.match(await page.locator('#blind-status').innerText(),/reviewed all matching pairs/);
   await page.reload();
   assert.ok(await page.locator('#vote-controls').isHidden());
   const pending=page.waitForEvent('download');await page.locator('#export-votes').click();
   const votes=JSON.parse(await contents(await pending));
   assert.equal(votes.length,1);assert.equal(votes[0].viewport,'mobile');assert.equal(votes[0].taskPreference,'tie');assert.equal(votes[0].state,'entry');
  }finally{await context.close()}
 });
 await check('Missing previews prevent a vote and a new pair recovers',async()=>{
  const {page,context}=await pageAt({width:390,height:640});
  try{
   await page.route('**/arena/images/*',route=>route.abort());
   await page.goto(base+'/arena/?view=blind');
   assert.match(await page.locator('#blind-status').innerText(),/Preview unavailable/);
   assert.equal(await page.locator('[data-vote]:enabled, #reveal:enabled').count(),0);
   await page.unroute('**/arena/images/*');
   await page.locator('#shuffle').click();
   await page.locator('[data-vote]:enabled').first().waitFor();
   assert.equal(await page.locator('#pair img').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)),true);
  }finally{await context.close()}
 });
 await check('Votes survive another tab and a second reveal of the same pair',async()=>{
  const {page,context}=await pageAt({width:390,height:640});
  try{
   const runs=[...new Map(reports.filter(r=>r.kind==='agent-evaluation'&&r.evaluatorRevision==='queue-v1.4.5').map(r=>[r.arm,r])).values()];
   const other=await context.newPage(),duplicate=await context.newPage();
   for(const p of [page,other,duplicate]){
    const pair=[runs[0],runs[p===other?2:1]];
    await p.route('**/data.js',route=>route.fulfill({contentType:'text/javascript',body:'window.ARENA_RESULTS = '+JSON.stringify(pair)}));
    await p.goto(base+'/arena/?view=blind');
    await p.locator('[data-vote="task"][data-choice="a"]').click();
    await p.locator('[data-vote="craft"][data-choice="tie"]').click();
   }
   for(const p of [page,other,duplicate])await p.locator('#reveal').click();
   assert.match(await duplicate.locator('#blind-status').innerText(),/Already reviewed/);
   const pending=page.waitForEvent('download');await page.locator('#export-votes').click();
   const votes=JSON.parse(await contents(await pending));
   assert.equal(votes.length,2);
   assert.deepEqual(new Set(votes.flatMap(v=>[v.a,v.b])),new Set(runs.slice(0,3).map(r=>r.id)));
  }finally{await context.close()}
 });
 await check('Directory search, empty recovery, coverage, source and run preparation work',async()=>{
  const {page,context}=await pageAt({width:390,height:640});
  try{
   await context.grantPermissions(['clipboard-read','clipboard-write']);
   await page.goto(base+'/arena/');
   assert.ok(await page.locator('#skills').isVisible());
   assert.equal(await page.locator('[data-skill]').count(),20);
   for(const name of ['Workshop check-in','Shift handoff']){
    await page.locator('#skill-search').fill(name);
    assert.ok(await page.locator('#skill-productive-ui').isVisible());
    assert.ok(await page.locator('#skill-frontend-design').isVisible());
   }
   await page.locator('#skill-search').fill('all');
   const count=await page.locator('[data-skill]:visible').count();
   await page.reload();
   assert.equal(await page.locator('#skill-search').inputValue(),'all');
   assert.equal(await page.locator('[data-skill]:visible').count(),count);
   await page.locator('#skill-search').fill('oil');
   assert.equal(await page.locator('[data-skill]:visible').count(),1);
   for(const task of ['Dilution Desk','Ceramic Shelves','Markdown Workbench'])assert.ok((await page.locator('#skill-oil-ui').innerText()).includes(task+' · oil-ui (3)'));
   assert.doesNotMatch(await page.locator('#skill-oil-ui').innerText(),/Not evaluated/);
   assert.equal(await page.locator('#skill-oil-ui th a').getAttribute('href'),'https://github.com/oil-oil/oil-ui');
   await page.locator('#skill-oil-ui summary').click();
   assert.match(await page.locator('#skill-oil-ui').innerText(),/open-source oil-ui/i);
   await page.locator('[data-prepare="oil-ui"]').click();
   assert.ok(await page.locator('#conditions').isVisible());
   assert.match(await page.locator('#prepare-command').innerText(),/--arm oil-ui/);
   await page.locator('#copy-prepare').click();
   assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.locator('#prepare-command').innerText());
   await page.locator('#skills-tab').click();
   await page.locator('#skill-search').fill('no-such-skill-xyz');
   assert.ok(await page.locator('#skill-empty').isVisible());
   await page.locator('#clear-skills').click();
   assert.equal(await page.locator('[data-skill]:visible').count(),20);
   await page.locator('#skill-coverage').selectOption('not-evaluated');
   assert.equal(await page.locator('[data-skill]:visible').count(),8);
   await page.locator('#skill-coverage').selectOption('dependency-unavailable');
   assert.equal(await page.locator('[data-skill]:visible').count(),1);
   await page.locator('#skill-stitch-skills [data-attempt]').click();
   assert.ok(await page.locator('#results').isVisible());
   assert.match(await page.locator('#run-content').innerText(),/Service unavailable/);
   assert.match(await page.locator('#run-content').innerText(),/No task score/);
   assert.match(await page.locator('#run-content pre').innerText(),/Stitch/);
   const stitch=originals.find(r=>r.id==='queue-v08-stitch-skills-1');
   await page.locator('.run-setup summary').click();
   const details=await page.locator('#run-content').innerText();
   for(const text of [stitch.model,stitch.skillRevision,stitch.budget.seconds+' seconds'])assert.ok(details.includes(text));
   await page.goto(base+'/arena/?view=results&run=queue-v08-no-skill-1');
   assert.equal(await page.locator('.score strong').innerText(),'8 / 11');
   await page.locator('#skills-tab').click();await page.reload();
   assert.ok(await page.locator('#skills').isVisible());
  }finally{await context.close()}
 });
 await check('New tasks preserve the brief, candidate, preview state and reproduction command',async()=>{
  const {page,context}=await pageAt({width:390,height:640});
  try{
   await page.goto(base+'/arena/?view=results');
   for(const task of ['checkin','handoff']){
    const group=page.locator('[data-cohort="'+task+'-2026-12"]');
    const matching=reports.filter(r=>r.cohort===task+'-2026-12');
    assert.ok(matching.length>0);
    assert.equal(await group.locator('[data-run]').count(),matching.length);
    const first=group.locator('[data-run]').first(),id=await first.getAttribute('data-run');
    await first.click();
    assert.equal(new URL(page.url()).searchParams.get('run'),id);
    const brief=await page.getByRole('link',{name:'Task prompt'}).getAttribute('href');
    const prompt=await context.newPage();
    await prompt.goto(base+'/arena/'+brief);
    assert.equal('# '+await prompt.locator('.task-brief h1').textContent()+'\n\n'+await prompt.locator('.task-brief pre').textContent(),await readFile('arena/tasks/'+task+'/TASK.md','utf8'));
    assert.ok(await prompt.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await prompt.close();
    assert.equal(await page.getByRole('link',{name:'Open isolated preview'}).getAttribute('href'),'candidates/'+id+'/index.html');
    await page.locator('#conditions-tab').click();
    assert.equal(await page.locator('#prepare-arm').inputValue(),matching.find(r=>r.id===id).arm);
    assert.match(await page.locator('#prepare-command').innerText(),new RegExp('--task '+task+' --arm'));
    await page.locator('#blind-tab').click();
    assert.equal(await page.locator('#blind-task').inputValue(),task);
    await page.locator('#blind-state').selectOption('active');
    await page.locator('#blind-viewport').selectOption('mobile');
    await page.waitForFunction(()=>[...document.querySelectorAll('#pair img')].every(i=>i.complete&&i.naturalWidth));
    const imgs=await page.locator('#pair img').evaluateAll(nodes=>nodes.map(i=>i.getAttribute('src')));
    assert.equal(imgs.length,2);
    assert.ok(imgs.every(src=>src.startsWith('images/'+task+'-')&&src.endsWith('-mobile-active.png')));
    assert.match(await page.locator('#blind-status').innerText(),task==='checkin'?/attendee/:/teammate/);
    await page.locator('#runs-tab').click();
   }
   await page.locator('#blind-tab').click();
   await page.locator('#blind-task').selectOption('checkin');
   await page.reload();
   assert.equal(await page.locator('#blind-task').inputValue(),'checkin');
   await page.locator('#conditions-tab').click();
   await page.locator('#prepare-task').selectOption('handoff');
   assert.match(await page.locator('#evaluate-command').innerText(),/-handoff-1\/run.json/);
  }finally{await context.close()}
 });
 await check('Static directory and original result links remain usable without JavaScript',async()=>{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:640}});
  try{
   const page=await context.newPage();await page.goto(base+'/arena/');
   assert.equal(await page.locator('[data-skill]').count(),20);
   assert.ok(await page.locator('#conditions').isVisible());
   assert.equal(await page.locator('#batch-results .batch-table tbody tr').count(),11);
   assert.ok((await page.locator('#batch-results .batch-table [data-run]').first().getAttribute('href')).startsWith('runs/'));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }finally{await context.close()}
 });
 await check('New cohorts keep tools, services and model settings matched for blind pairs',async()=>{
  const {page,context}=await pageAt({width:1440,height:900});
  try{
   const inputs=[...new Map(reports.filter(r=>r.kind==='agent-evaluation'&&r.evaluatorRevision==='queue-v1.4.5').map(r=>[r.arm,r])).values()].slice(0,2);
   let data=inputs.map(r=>({...r,cohort:'component-test',modelSettings:'host default',tools:['shell','browser'],serviceMode:'local',services:[],split:'public-practice'}));
   data[1].tools=['shell'];
   await page.route('**/data.js',route=>route.fulfill({contentType:'text/javascript',body:'window.ARENA_RESULTS = '+JSON.stringify(data)}));
   await page.goto(base+'/arena/?view=blind');assert.equal(await page.locator('#pair img').count(),0);
   data[1].tools=['browser','shell'];data[1].serviceMode='service-assisted';data[1].services=['test service'];
   await page.reload();assert.equal(await page.locator('#pair img').count(),0);
   data[1].serviceMode='local';data[1].services=[];data[1].modelSettings='different';
   await page.reload();assert.equal(await page.locator('#pair img').count(),0);
   data[1].modelSettings='host default';
   await page.reload();assert.equal(await page.locator('#pair img').count(),2);
   await page.locator('[data-vote="task"][data-choice="a"]').click();
   await page.locator('#blind-state').selectOption('active');
   assert.equal(await page.locator('[data-vote="task"][aria-pressed="true"]').count(),0);
   assert.ok(await page.locator('#reveal').isDisabled());
  }finally{await context.close()}
 });
 await check('Report and case have no uncaught application errors',()=>assert.deepEqual(result.consoleErrors,[]));
}finally{
 await writeFile(resolve(output,'report-checks.json'),JSON.stringify(result,null,2)+'\n');await browser.close();await new Promise(ok=>server.close(ok));
}
console.log(JSON.stringify({passed:result.checks.filter(c=>c.status==='passed').length,failed:result.checks.filter(c=>c.status==='failed').length}));
process.exitCode=result.checks.some(c=>c.status==='failed')?1:0;
