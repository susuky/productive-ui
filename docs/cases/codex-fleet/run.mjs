import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const sourceRoot=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(process.argv[3] || '.artifacts/codex-fleet');
await mkdir(root,{recursive:true});
const mode=process.argv[2]||'before';
if(!['before','after'].includes(mode))throw new Error('Use before or after');
const assets=JSON.parse(await readFile(path.join(sourceRoot,mode+'-source.json'),'utf8'));
const names=['Export report fails with long names','Review keyboard navigation','Build order search','Fix mobile editor','Update release notes','Check chart range','Add document outline','Verify saved drafts'];
const jobs=Array.from({length:36},(_,i)=>({job_id:'job-'+String(1000+i),role:i%3?'worker':'review',profile:'default',base_cwd:'/projects/'+['atlas','notebook','studio'][i%3],workdir:'/projects/'+['atlas','notebook','studio'][i%3],branch:'feature/task-'+(i+1),model:'worker',reasoning_effort:'high',node:'local',status:i%8===0?'failed':i%8===1?'running':i%8===2?'queued':'done',summary_preview:names[i%8],prompt_preview:names[i%8],last_activity:i%8===1?'item.started: command_execution':'turn.completed',events_count:12+i,elapsed_sec:100+i*18,created_at:'2026-12-03T15:00:00Z',started_at:'2026-12-03T15:01:00Z',finished_at:i%8>2?'2026-12-03T15:10:00Z':null,report:i%8===0?{summary:'CSV export stops when a document title wraps. Preserve the filter while checking the failure.',status:'blocked',open_issues:['The export button remains disabled after validation.']}:{summary:'Reviewed the selected workflow.'},log_tail:['Task started','Browser check completed'],turns:1,exit_code:i%8===0?1:0,use_worktree:false}));
const settings={default_model:'worker',default_reasoning_effort:'high',default_sandbox:'inherit',default_max_concurrency:4,default_timeout_sec:0,auto_cleanup_days:14};
const coordinator={ready:false,model:'worker',key_source:'',has_saved_key:false};
const mutations=[];
const server=createServer(async(req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname.startsWith('/api/')){if(req.method!=='GET'){mutations.push(req.url);res.writeHead(405);res.end('{}');return;}let data;
if(u.pathname==='/api/info')data={settings,user_defaults:{},codex_version:'fixture',running_jobs:5,total_jobs:36,available_models:['worker'],cache_stats:{overall_cache_hit_pct:72,total_cached_tokens:72000,total_input_tokens:100000},remote_guide:{},nodes:[],projects:{studio:{alias:'studio',path:'/projects/studio',default_profile:'default'}},coordinator};
else if(u.pathname==='/api/jobs'){const status=u.searchParams.get('status');data={jobs:jobs.filter(j=>!status||j.status===status)};}
else if(u.pathname.startsWith('/api/jobs/'))data=jobs.find(j=>j.job_id===u.pathname.split('/')[3]);
else if(u.pathname==='/api/settings')data=settings;
else if(u.pathname==='/api/profiles')data={default:{name:'default',description:'',default_sandbox:'inherit',structured_output:true}};
else if(u.pathname==='/api/coordinator')data=coordinator;
else if(u.pathname==='/api/conversations')data={conversations:[]};
else if(u.pathname==='/api/nodes')data={nodes:[]};
else data={};res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data));return;}
try{const file=u.pathname==='/'?'index.html':path.basename(u.pathname);if(!(file in assets)){res.writeHead(404);res.end('Not found');return;}const data=assets[file];res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'});res.end(data);}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});const output={mode,browser:browser.version(),deviceScaleFactor:1,timezone:'Asia/Taipei',method:'Same 36 synthetic jobs, 100% browser zoom, initial scroll. Static assets only; local fixture GET endpoints. No production service.',metrics:{},checks:{},mutations,errors:[]};
try{for(const [label,width,height] of [['desktop',1440,900],['mobile',390,844],['short-mobile',390,480],['small-phone',320,568],['tablet',768,768],['short-laptop',1024,600]]){const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',colorScheme:'light',timezoneId:'Asia/Taipei'});const page=await context.newPage();await page.addInitScript(()=>{const NativeDate=Date;const fixed=1796315700000;window.Date=class extends NativeDate{constructor(...args){super(...(args.length?args:[fixed]));}static now(){return fixed;}};});page.on('pageerror',e=>output.errors.push(e.message));page.setDefaultTimeout(8000);await page.goto('http://127.0.0.1:'+server.address().port+'/#jobs');await page.locator('#jobs-tbody tr').first().waitFor();await page.evaluate(()=>window.scrollTo(0,0));output.metrics[label]=await page.evaluate(()=>{const rows=[...document.querySelectorAll('#jobs-tbody tr')];const rect=rows[0].getBoundingClientRect();return{firstRowTop:rect.top,fullyVisibleRows:rows.filter(e=>{const b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight}).length,titleFontSize:getComputedStyle(rows[0].querySelector('button')).fontSize,primaryColor:getComputedStyle(rows[0].querySelector('button')).color,secondaryColor:getComputedStyle(rows[0].querySelector('.row-secondary')).color,surfaceColor:getComputedStyle(document.querySelector('.ledger')).backgroundColor,overflow:document.documentElement.scrollWidth-innerWidth};});await page.screenshot({path:root+'/'+mode+'-'+label+'.png'});await page.locator('[data-filter="failed_or_cancelled"]').click();await page.locator('#job-search').fill('Export');await page.waitForTimeout(150);await page.locator('#jobs-tbody tr button').first().click();await page.locator('#detail-content').waitFor({state:'visible'});output.checks[label+'DetailOpen']=await page.locator('#detail-report').innerText();output.checks[label+'ListHiddenInDetail']=!await page.locator('#jobs-workspace .ledger').isVisible();await page.screenshot({path:root+'/'+mode+'-'+label+'-detail.png'});await page.locator('#btn-close-detail').click();output.checks[label+'FilterAfterClose']=await page.locator('[data-filter="failed_or_cancelled"]').getAttribute('aria-pressed');output.checks[label+'QueryAfterClose']=await page.locator('#job-search').inputValue();await page.reload();await page.locator('#jobs-tbody tr').first().waitFor();output.checks[label+'FilterAfterReload']=await page.locator('[data-filter="failed_or_cancelled"]').getAttribute('aria-pressed');output.checks[label+'QueryAfterReload']=await page.locator('#job-search').inputValue();output.checks[label+'SavedURL']=page.url().replace(/http:\/\/127\.0\.0\.1:\d+/,'');if(mode==='after') {
assert.equal(output.metrics[label].overflow,0,label+' page overflow');
if(height<650&&width<500)assert.ok(output.metrics[label].fullyVisibleRows>=1,label+' starts with at least one complete job');
const ratio=(a,b)=>{const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(n=>{const s=Number(n)/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});return v[0]*.2126+v[1]*.7152+v[2]*.0722;};const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
output.metrics[label].primaryContrast=+ratio(output.metrics[label].primaryColor,output.metrics[label].surfaceColor).toFixed(2);
output.metrics[label].secondaryContrast=+ratio(output.metrics[label].secondaryColor,output.metrics[label].surfaceColor).toFixed(2);
assert.ok(output.metrics[label].primaryContrast>=4.5);
assert.ok(output.metrics[label].secondaryContrast>=4.5);
if(width<500&&height<650){assert.equal(await page.locator('#job-metrics').isVisible(),false);await page.locator('#toggle-job-metrics').click();assert.equal(await page.locator('#job-metrics').isVisible(),true);await page.locator('#toggle-job-metrics').click();}

assert.equal(output.checks[label+'FilterAfterReload'],'true',label+' filter survives reload');
assert.equal(output.checks[label+'QueryAfterReload'],'Export',label+' search survives reload');
await page.locator('#job-search').fill('unmatched-query');
await page.locator('#clear-job-filters').waitFor({state:'visible'});
await page.locator('#clear-job-filters').click();
assert.equal(await page.locator('#job-search').inputValue(),'');
assert.equal(await page.locator('[data-filter="all"]').getAttribute('aria-pressed'),'true');
await page.waitForFunction(()=>document.querySelectorAll('#jobs-tbody tr').length===36);
await page.locator('#jobs-tbody tr').nth(10).scrollIntoViewIfNeeded();
const scrollBefore=await page.evaluate(()=>window.scrollY);
await page.locator('#jobs-tbody tr button').nth(10).focus();
await page.keyboard.press('Enter');
await page.locator('#detail-content').waitFor({state:'visible'});
if(width<1024) assert.equal(await page.locator('#jobs-workspace .ledger').isVisible(),false);
await page.locator('.detail-meta-disclosure summary').click();
assert.ok((await page.locator('#detail-meta').innerText()).includes('job-1010'));
await page.locator('#btn-close-detail').focus();
await page.keyboard.press('Escape');
await page.waitForTimeout(50);
assert.equal(await page.locator('#detail-panel').isVisible(),false);
assert.equal(await page.evaluate(()=>document.activeElement.closest('tr')?.dataset.jobId),'job-1010');
assert.ok(Math.abs((await page.evaluate(()=>window.scrollY))-scrollBefore)<=2,label+' scroll restored');
output.checks[label+'RecoveryAndKeyboard']='passed';
}
await context.close();}}catch(error){output.failure=error.message;throw error;}finally{await browser.close();await new Promise(r=>server.close(r));await writeFile(root+'/'+mode+'-results.json',JSON.stringify(output,null,2));console.log(JSON.stringify(output,null,2));}

if(mode==='after'){assert.deepEqual(output.errors,[]);assert.deepEqual(mutations,[]);}
