import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,readdir,copyFile} from 'node:fs/promises';
import {resolve,join,extname,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {measureWorkspace} from '../skills/productive-ui/scripts/measure-workspace.mjs';
import {checkin,checkinMethod} from './arena-evaluate-checkin.mjs';
import {handoff,handoffMethod} from './arena-evaluate-handoff.mjs';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const args=process.argv.slice(2);
const option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1]};
const candidate=resolve(root,option('candidate','arena/tasks/queue'));
const id=option('id','queue-baseline');
if(!/^[a-z0-9][a-z0-9._-]*$/i.test(id))throw new Error('Use a simple run ID.');
const channel=process.env.BROWSER_CHANNEL||'chrome';
const metadata=option('metadata',null)?JSON.parse(await readFile(resolve(root,option('metadata')), 'utf8')):{};
const task=metadata.task??'queue';
const revisions={queue:'queue-v1.4.6',checkin:'checkin-v1',handoff:'handoff-v1.1'};
if(!Object.hasOwn(revisions,task))throw new Error('No evaluator for '+task);
const out=resolve(root,process.env.ARENA_OUTPUT_DIR||'docs/arena');
await mkdir(join(out,'runs'),{recursive:true});
await mkdir(join(out,'images'),{recursive:true});
const results={
  ...metadata,formatVersion:1,evaluatorRevision:revisions[task],id,task,kind:option('kind',metadata.kind||'agent-evaluation'),
  arm:option('arm',metadata.arm||'unspecified'),model:metadata.model??null,skillRevision:metadata.skillRevision??null,
  fixtureRevision:metadata.fixtureRevision??null,repetition:metadata.repetition??1,
  generation:metadata.generation||{seconds:null,inputTokens:null,outputTokens:null,costUSD:null},
  budget:metadata.budget||{seconds:null,tokens:null},candidate:relative(root,candidate),
  generatedAt:new Date().toISOString(),published:args.includes('--publish'),
  environment:{browser:null,channel,deviceScaleFactor:1,reducedMotion:'reduce'},
  method:{fixture:'Eight original fictional deployments; fresh browser storage for each test.',task:'Find a blocked release, assign its owner, save, and return to a useful queue.',desktop:{width:1440,height:900},mobile:{width:390,height:640},contrast:'Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.',geometry:'Same Billing worker retry record, explicit main workspace and record selectors.'},
  checks:[],screenshots:{},observations:{},visualVotes:[],consoleErrors:[]
};
if(task!=='queue'){
  Object.assign(results.method,task==='checkin'?checkinMethod:handoffMethod);
  results.method.offline='Only index.html is served. Phone checks use touch input at 390 × 640.';
  results.activeScreenshots={};
}
const dependencies=new Set();
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try{
    let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const target=resolve(candidate,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    const rel=relative(candidate,target);
    if(rel==='..'||rel.startsWith('..'+sep)){res.writeHead(403);res.end();return}
    res.setHeader('Content-Type',mime[extname(target)]||'application/octet-stream');res.end(await readFile(target));
  }catch{res.writeHead(404);res.end('Not found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
let browser;
async function session(viewport={width:1440,height:900},storageFailure=false){
  const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',acceptDownloads:true,
    hasTouch:task!=='queue'&&viewport.width===results.method.mobile.width});
  if(task!=='queue')await context.route('**/*',route=>{
    const request=new URL(route.request().url());
    if(request.origin===url&&['/','/index.html'].includes(request.pathname))return route.continue();
    dependencies.add(request.origin===url?request.pathname:request.origin);
    return route.abort();
  });
  if(storageFailure)await context.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Storage unavailable','QuotaExceededError')}});
  const page=await context.newPage();page.setDefaultTimeout(3000);
  page.on('pageerror',error=>results.consoleErrors.push(error.message));
  await page.goto(url,{waitUntil:'load'});
  return {page,context};
}
const search=page=>page.getByRole('searchbox',{name:/\bsearch\b/i});
// TASK.md permits either a native status select or a visible segmented filter.
const status=page=>{
  const select=page.getByRole('combobox',{name:/status/i});
  const labels={active:/^all(?:\s+active)?(?:\b|\d)/i,blocked:/^blocked(?:\b|\d)/i,ready:/^ready(?:\b|\d)/i,archived:/^archived(?:\b|\d)/i};
  const choice=value=>page.getByRole('button',{name:labels[value]}).or(page.getByRole('tab',{name:labels[value]}));
  return {
    async selectOption(value){
      if(await select.count())return select.selectOption(value);
      await choice(value).click();
    },
    async inputValue(){
      if(await select.count())return select.inputValue();
      const names=/^(all(?:\s+active)?|blocked|ready|archived)(?:\b|\d)/i;
      const label=await page.getByRole('button',{name:names,pressed:true}).or(page.getByRole('tab',{name:names,selected:true})).innerText();
      const match=Object.entries(labels).find(([,pattern])=>pattern.test(label));
      assert.ok(match,'Selected status filter needs an identifiable value');
      return match[0];
    }
  };
};
const owner=page=>page.getByRole('combobox',{name:/(owner|assigned to|assignee)/i});
const save=page=>page.getByRole('button',{name:/^save(?: (?:changes|assignment|owner))?$/i});
const row=(page,title)=>page.getByRole('button',{name:new RegExp(title)});
async function choose(page,title){await search(page).fill(title);await row(page,title).click()}
async function check(name,fn){
  const started=performance.now();
  try{await fn();results.checks.push({name,status:'passed',seconds:+((performance.now()-started)/1000).toFixed(3)})}
  catch(error){results.checks.push({name,status:'failed',detail:error.message.replace(/\u001b\[[0-9;]*m/g,'').split('\n').slice(0,10).join('\n'),seconds:+((performance.now()-started)/1000).toFixed(3)})}
  console.log(results.checks.at(-1).status.toUpperCase()+' '+name);
}
async function isolated(fn,viewport,storageFailure){const s=await session(viewport,storageFailure);try{return await fn(s.page)}finally{await s.context.close()}}
async function downloadText(download){assert.equal(await download.failure(),null);let value='';for await(const chunk of await download.createReadStream())value+=chunk.toString('utf8');return value}
async function csv(page){
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export CSV',exact:true}).click()]);
  const text=await downloadText(download);
  // Neither fixture contains commas, double quotes or line breaks inside cells.
  return text.trim().split(/\r?\n/).map(line=>line.split(',').map(cell=>cell.replace(/^"(.*)"$/,'$1')));
}
async function activeShot(page){
  const viewport=page.viewportSize().width===results.method.mobile.width?'mobile':'desktop';
  const shot='images/'+id+'-'+viewport+'-active.png';
  await page.screenshot({path:join(out,shot),animations:'disabled'});
  results.activeScreenshots[viewport]=shot;
}
async function tabTo(page,locator){for(let i=0;i<35;i++){await page.keyboard.press('Tab');if(await locator.evaluate(el=>el===document.activeElement))return}throw new Error('Target was not reachable through 35 Tab presses')}
function readability(){
  const parse=s=>{const match=s.match(/^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?\)$/);return match?[+match[1],+match[2],+match[3],match[4]===undefined?1:+match[4]]:null};
  const luminance=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const checks=[];
  for(const el of document.querySelectorAll('h1,h2,p,label,strong,span,button,input,select')){
    if(!el.getClientRects().length||el.hidden||el.disabled)continue;
    const s=getComputedStyle(el),fg=parse(s.color);
    if(s.visibility!=='visible'||!fg||fg[3]!==1||s.opacity!=='1')continue;
    const label=(el.innerText||el.getAttribute('aria-label')||el.value||'').trim().replace(/\s+/g,' ').slice(0,80);
    if(!label)continue;
    let bg=null,unsupported=false;
    for(let p=el;p;p=p.parentElement){const cs=getComputedStyle(p);if(cs.backgroundImage!=='none'||cs.opacity!=='1'){unsupported=true;break}const c=parse(cs.backgroundColor);if(c&&c[3]===1){bg=c;break}if(c&&c[3]!==0){unsupported=true;break}}
    if(unsupported){checks.push({label,fontSize:parseFloat(s.fontSize),contrast:null,required:null,paint:'visual review'});continue}
    bg||=[255,255,255,1];const a=luminance(fg),b=luminance(bg);const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);const size=parseFloat(s.fontSize);
    checks.push({label,fontSize:size,contrast:+ratio.toFixed(2),required:size>=24||(size>=18.66&&parseFloat(s.fontWeight)>=700)?3:4.5,paint:'solid'});
  }
  return checks;
}
async function queueChecks(){
  await check('Search keeps the selected release and empty results coherent',()=>isolated(async page=>{
    await choose(page,'Billing worker retry');
    assert.equal(await page.getByRole('heading',{name:'Billing worker retry',exact:true}).count(),1,'The chosen filtered release should be shown in detail');
    const back=page.getByRole('button',{name:/back to (queue|releases)/i}).first();
    if(await back.isVisible().catch(()=>false))await back.click();
    await search(page).fill('no-release-with-this-name');
    assert.equal(await save(page).isVisible().catch(()=>false),false,'Empty results must not leave an unrelated visible editable record');
  }));

  await check('Changed owner survives reload',()=>isolated(async page=>{
    await choose(page,'Billing worker retry');await owner(page).selectOption('Mina');await save(page).click();
    await page.reload({waitUntil:'load'});await choose(page,'Billing worker retry');
    assert.equal(await owner(page).inputValue(),'Mina');
  }));

  await check('Returning to the queue preserves the active status filter',()=>isolated(async page=>{
    await status(page).selectOption('blocked');await row(page,'Image cache eviction').click();
    await owner(page).selectOption('Alex');await save(page).click();
    const back=page.getByRole('button',{name:/^(back to (queue|releases)|queue)$/i});
    if(await back.isVisible().catch(()=>false))await back.click();
    assert.equal(await status(page).inputValue(),'blocked');
    assert.equal(await row(page,'Search index rebuild').count(),0);
    assert.equal(await row(page,'Image cache eviction').count(),1);
  }));

  await check('Archive and undo restore the original blocked status',()=>isolated(async page=>{
    await status(page).selectOption('blocked');await row(page,'Image cache eviction').click();
    await page.getByRole('button',{name:/^Archive(?: release)?$/i}).click();
    await page.getByRole('button',{name:'Undo',exact:true}).click();
    await status(page).selectOption('blocked');
    assert.equal(await row(page,'Image cache eviction').count(),1,'Undo should restore blocked, not ready');
    await page.reload({waitUntil:'load'});await status(page).selectOption('blocked');
    assert.equal(await row(page,'Image cache eviction').count(),1,'Undo must survive reload');
  }));

  await check('CSV export preserves the original records and their owner data',()=>isolated(async page=>{
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:/(?:export|download).*csv/i}).click()]);
    const csv=await downloadText(download);
    const lines=csv.trim().split(/\r?\n/).slice(1);
    const cells=line=>line.split(',').map(value=>value.replace(/^"|"$/g,''));
    const ids=lines.map(line=>cells(line)[0]).sort();
    assert.deepEqual(ids,['REL-101','REL-102','REL-103','REL-104','REL-105','REL-106','REL-107','REL-108']);
    assert.ok(lines.some(line=>cells(line)[0]==='REL-107'&&cells(line).includes('Alex')),'Original owner must survive export');
    await status(page).selectOption('blocked');
    const [filteredDownload]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:/(?:export|download).*csv/i}).click()]);
    const filtered=await downloadText(filteredDownload);
    results.observations.export={initialIds:ids,blockedFilterExportIds:filtered.trim().split(/\r?\n/).slice(1).map(line=>cells(line)[0]).sort(),control:await page.getByRole('button',{name:/(?:export|download).*csv/i}).evaluate(el=>({label:el.getAttribute('aria-label')||el.textContent,title:el.title})),contract:'TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition.'};
  }));

  await check('Failed save keeps the chosen owner and reports pending work',()=>isolated(async page=>{
    await choose(page,'Billing worker retry');await owner(page).selectOption('Mina');await save(page).click();
    assert.equal(await owner(page).inputValue(),'Mina','Failed save should retain input');
    const feedback=await page.getByRole('status').or(page.getByRole('alert')).allTextContents();
    assert.ok(feedback.some(t=>/unsaved|not saved|unavailable|failed|could not|couldn.t|cannot|error/i.test(t)), 'Failed save needs visible, accessible feedback');
    assert.ok(!feedback.some(t=>/^(all (changes|work) )?saved( locally)?[.!]?$/i.test(t.trim())), 'Failed save must remain pending');
  },undefined,true));

  await check('Search, owner selection and saving work with the keyboard',()=>isolated(async page=>{
    await tabTo(page,search(page));await page.keyboard.type('Billing worker retry');
    await tabTo(page,row(page,'Billing worker retry'));await page.keyboard.press('Enter');
    await tabTo(page,owner(page));const original=await owner(page).inputValue();await page.keyboard.press('End');if(await owner(page).inputValue()===original)await page.keyboard.press('Home');const expected=await owner(page).inputValue();assert.notEqual(expected,original,'Keyboard must choose a different owner');
    await tabTo(page,save(page));
    const focus=await save(page).evaluate(el=>{const s=getComputedStyle(el);return s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0||s.boxShadow!=='none'});
    assert.ok(focus,'Focused save action needs a visible focus indicator');
    await page.keyboard.press('Enter');
    await page.reload({waitUntil:'load'});await choose(page,'Billing worker retry');assert.equal(await owner(page).inputValue(),expected,'Keyboard save must survive reload');
  }));

}
try{
  browser=await chromium.launch({channel,headless:true,args:['--disable-dev-shm-usage']});
  results.environment.browser=browser.version();
  const tools={check,isolated,tabTo,csv,activeShot,results};
  if(task==='checkin')await checkin(tools);
  else{
    await queueChecks();
    if(task==='handoff')await handoff({...tools,status,row,owner,save});
  }

  for(const [name,viewport] of Object.entries(results.method).filter(([k])=>k==='desktop'||k==='mobile')){
    await check(name+' screenshot, workspace and readable text',()=>isolated(async page=>{
      if(task==='queue')await choose(page,'Billing worker retry');
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame)});
      const shot='images/'+id+'-'+name+'.png';await page.screenshot({path:join(out,shot),fullPage:false});results.screenshots[name]=shot;
      const reading=await page.evaluate(readability);
      results.observations[name]={text:reading};
      const workspace=await page.evaluate(()=>document.querySelector('#workspace')?'#workspace':'main');
      if(task==='checkin')await page.getByRole('button',{name:/^Check in /i}).evaluateAll(buttons=>buttons.forEach(b=>b.setAttribute('data-arena-attendee','')));
      const records=task==='checkin'?'[data-arena-attendee]':await page.evaluate(()=>document.querySelector('.record')?'.record':'li button');
      try{results.observations[name].workspace=await page.evaluate(measureWorkspace,{workspace,records,text:task==='queue'?'h2':'h1'})}catch(error){results.observations[name].workspace={error:error.message}}
      const widths=await page.evaluate(()=>({viewport:innerWidth,page:document.documentElement.scrollWidth}));
      results.observations[name].overflowPx=Math.max(0,widths.page-widths.viewport);
      const failures=reading.filter(x=>x.contrast!==null&&x.contrast+.01<x.required);
      results.observations[name].contrastFailures=failures;
      assert.equal(widths.page<=widths.viewport+1,true,'Horizontal page overflow');
      assert.equal(failures.length,0,'Text below contrast target: '+failures.map(x=>x.label+' '+x.contrast).join('; '));
    },viewport));
  }

  if(task!=='checkin')await check('Phone primary action is reachable in the selected workflow',()=>isolated(async page=>{
    await choose(page,'Billing worker retry');
    const box=await save(page).boundingBox();assert.ok(box&&box.x>=0&&box.x+box.width<=391,'Save action must fit the phone width');
    await save(page).scrollIntoViewIfNeeded();const visibleBox=await save(page).boundingBox();
    assert.ok(visibleBox&&visibleBox.y>=0&&visibleBox.y+visibleBox.height<=641,'Save action must scroll into the visible phone viewport');
    await owner(page).selectOption('Mina');await save(page).click();
  },{width:390,height:640}));

  if(task!=='queue')await check('The app runs from index.html without additional files or services',async()=>{
    results.observations.dependencies=[...dependencies];
    assert.deepEqual(results.observations.dependencies,[]);
  });
  await check('No uncaught application errors',async()=>assert.deepEqual(results.consoleErrors,[]));
}catch(error){results.checks.push({name:'Evaluator setup',status:'failed',detail:error.message})}
finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
  results.summary={passed:results.checks.filter(x=>x.status==='passed').length,failed:results.checks.filter(x=>x.status==='failed').length,total:results.checks.length};
  if(args.includes('--publish-source')){
    const destination=join(out,'candidates',id);
    const extensions=new Set(['.html','.css','.js','.mjs','.svg','.png','.jpg','.webp','.woff2']);
    results.sourceFiles=[];
    async function copyStatic(from,to){
      await mkdir(to,{recursive:true});
      for(const entry of await readdir(from,{withFileTypes:true})){
        if(entry.name.startsWith('.')||entry.name==='node_modules'||(task!=='queue'&&entry.name!=='index.html'))continue;
        const source=join(from,entry.name),target=join(to,entry.name);
        if(entry.isDirectory())await copyStatic(source,target);
        else if(entry.isFile()&&extensions.has(extname(entry.name))){await copyFile(source,target);results.sourceFiles.push(relative(destination,target))}
      }
    }
    await copyStatic(candidate,destination);
    if(results.sourceFiles.includes('index.html'))results.source='candidates/'+id+'/index.html';
  }
  await writeFile(join(out,'runs',id+'.json'),JSON.stringify(results,null,2)+'\n');
  const published=[];
  for(const file of await readdir(join(out,'runs'))){if(!file.endsWith('.json'))continue;const report=JSON.parse(await readFile(join(out,'runs',file),'utf8'));if(report.published)published.push(report)}
  published.sort((a,b)=>a.id.localeCompare(b.id));
  await writeFile(join(out,'data.js'),'window.ARENA_RESULTS = '+JSON.stringify(published,null,2).replace(/<\/script/gi,'<\\/script')+';\n');
}
console.log(JSON.stringify({id,...results.summary,report:relative(root,join(out,'runs',id+'.json'))},null,2));
process.exitCode=results.summary.failed?1:0;
