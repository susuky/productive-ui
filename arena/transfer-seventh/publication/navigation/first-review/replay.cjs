const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),child=require('node:child_process'),http=require('node:http'),url=require('node:url'),assert=require('node:assert/strict');
const out=__dirname, file=(name)=>path.join(out,name), write=(name,contents)=>fs.writeFileSync(file(name),typeof contents=='string'?contents:JSON.stringify(contents,null,2));
const root=path.resolve(out,'../../..'),docs=path.join(root,'docs'), mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.webp':'image/webp','.wav':'audio/wav','.woff2':'font/woff2','.mjs':'text/javascript','.ico':'image/x-icon'};
let S,B,home,base;
async function serve(fn){
try{if(process.env.ARENA_REVIEW_HTTPS){home=process.env.ARENA_REVIEW_HTTPS;base=new URL('../',home).href.replace(/\/$/,'')}
else{S=http.createServer((req,res)=>{let loc=path.resolve(docs,'.'+decodeURIComponent(new URL(req.url,"http://local").pathname));if(!loc.startsWith(docs+'/'))return res.writeHead(403).end();if(fs.statSync(loc,{throwIfNoEntry:false})?.isDirectory())loc+='/index.html';if(!fs.statSync(loc,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':(mime[path.extname(loc)]||'text/plain')+'; charset=utf-8'});fs.createReadStream(loc).pipe(res)});
await new Promise(r=>S.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+S.address().port;home=base+'/arena/index.html'}
B=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']});await fn();
}finally{await B?.close();S?.closeAllConnections();if(S)await new Promise(r=>S.close(r))}}
const ctx=async(w=1440,h=w===1440?900:w===390?640:480)=>{const c=await B.newContext({viewport:{width:w,height:h},hasTouch:w<800,isMobile:w<800,ignoreHTTPSErrors:false,acceptDownloads:true});c.setDefaultTimeout(4000);return c};
const wait=p=>p.waitForTimeout(90);
const goto=async(p,query='')=>{await p.goto(home+query,{waitUntil:'load',timeout:15000});await wait(p)};
const body=p=>p.locator('body').innerText();
const visible=p=>p.locator('button:visible,a:visible,select:visible,input:visible,textarea:visible,img:visible,summary:visible,[role=tab]:visible').evaluateAll(es=>es.map(e=>[e.tagName,e.id,e.getAttribute('aria-label')||e.alt||'',e.value||'',e.tagName==='SELECT'?[e.options.length,e.selectedOptions[0]?.textContent]:e.innerText?.trim()?.slice(0,95),e.getAttribute('href')||e.getAttribute('src')||''].filter(Boolean).join(' ')));
const log=console.log;
const hit=async(p,element,keystroke=false)=>{if(p.viewportSize().width<800)await element.tap();else if(keystroke)await element.press('Enter');else await element.click();await wait(p)};
const role=(p,r,name)=>p.getByRole(r,{name,exact:typeof name==='string'});
const button=(p,n)=>role(p,'button',n);const link=(p,n)=>role(p,'link',n);
const shot=(p,n)=>p.screenshot({path:file(n+'.jpg'),type:'jpeg',quality:83});


const tasks=['seventh-payment-match','seventh-sound-regions','seventh-image-compare'],[pay,sound,paint]=tasks,prod='productive-ui',none='no-skill',oil='oil-ui';
const stem=(p)=>new URL(p.url()).search;
async function choose(p,id,target){
 const e=p.locator('#'+id),old=await e.inputValue(),run=id==='run-select',index=await e.evaluate((el,v)=>[...el.options].findIndex(o=>el.id==='run-select'?o.text.startsWith(v+' ·'):o.value===v),target);assert.ok(index>=0,id+' '+target);
 await hit(p,e);
 if(run){await p.keyboard.type(target,{delay:18})}
 else {await p.keyboard.press('Home');for(let i=0;i<index;i++)await p.keyboard.press('ArrowDown')}
 await p.keyboard.press('Enter');await wait(p);
 assert.equal(await e.evaluate(el=>el.selectedIndex),index,[id,target,old,stem(p)].join(' '));
}
const tab=async(p,id)=>hit(p,p.locator('#'+id+'-tab'),id==='runs');
async function snap(p){
 await p.waitForLoadState('load');await p.locator(({conditions:'#prepare-task',skills:'#skill-search',results:'#run-select',blind:'#blind-task'})[new URL(p.url()).searchParams.get('view')||'skills']).waitFor({state:'visible'});let s=await p.evaluate(()=>{
 const pick=id=>document.getElementById(id),v=id=>pick(id)?.value;
 const sel=id=>pick(id)?.selectedOptions[0]?.text;
 const root=document.documentElement;
 const href=n=>[...document.links].find(e=>e.offsetWidth&&e.innerText.trim()===n)?.getAttribute('href');
 const all=document.body.innerText;
 const q=new URL(location.href).searchParams;
 let view=q.get('view')||'skills',w={url:location.search,view,width:innerWidth,overflow:root.scrollWidth-innerWidth};
 if(view==='conditions')Object.assign(w,{task:v('prepare-task'),arm:v('prepare-arm'),prompt:href('Task brief'),command:all.match(/node scripts\/arena-run\.mjs prepare[^\n]+/)?.[0],judge:all.match(/cat arena\/.+REVIEW\.md/)?.[0]});
 if(view==='results')Object.assign(w,{selection:sel('run-select')||null,raw:href('Raw observations')||null,prompt:href('Task prompt')||null,empty:all.includes('No published run'),back:href('Prepare a comparison')?.split('?').at(-1)});
 if(view==='blind')Object.assign(w,{task:v('blind-task'),state:v('blind-state'),viewport:v('blind-viewport')});
 return w
 });return s;
}
const info={source:'local docs/arena/index.html',request:{model:'gpt-6.3-astra',effort:'max'},reviewerSelfReport:{role:'Independent Arena product reviewer',model:'GPT-6 based Codex',effort:null},usage:null,runs:[],firstExploration:[
 'Fresh landing showed Skills, search and 20 skills. Recording regions · candidate opened seventh-h05. Results dropdown showed 567 attempts. 320×480 selection via tap + ArrowDown changed seventh-h32 to seventh-h33.',
 'seventh-h32 showed 12/12, step 5 blocked on short phone, and 768 seconds. Blind active short phone drew h32/h29 and labeled A blocked. My first Reveal attempt before voting timed out on the disabled button. After both choices, reveal identified both trials.',
 'seventh-payment-match + abe-ui-ux after changing task and arm from seventh-h32 showed No published run and a matching Prepare link. queue-baseline kept its fixture label on return. Mixed URLs resolved to the explicit run.',
 'Seventh study showed 36/36 builds, 9 groups, 432 records, 720 designated observations and 539/540 intended states, null usage and reported durations. The miniPaint license link ended in MIT-LICENSE.txt. fifth-f03 displayed first focus loss separately from the v29 correction and original score.'
]};
const pathPre=process.env.PRE||'flows.json';
async function first(w){
 let c=await ctx(w),p=await c.newPage(),r={width:w,height:p.viewportSize().height,route:[],errors:[],pairs:[]};info.runs.push(r);p.on('pageerror',e=>r.errors.push(e.message));
 const save=async(label,expect={})=>{const st=await snap(p);r.route.push({label,...st});for(const [k,v]of Object.entries(expect)){if(v instanceof RegExp)assert.match(st[k]||'',v,label+' '+k+' '+JSON.stringify(st));else assert.equal(st[k],v,label+' '+k+' '+JSON.stringify(st))}if(st.overflow>0)r.errors.push(label+' overflow '+st.overflow);return st};
 const restore=async(label)=>{
 const a=await save(label);await p.reload();await wait(p);const b=await snap(p);
 const nc=await ctx(w);let d;try{const np=await nc.newPage();await goto(np,a.url);d=await snap(np)}finally{await nc.close()}
 assert.deepEqual(b,a,label+' reload');assert.deepEqual(d,a,label+' fresh context');r.route.at(-1).reloadAndFreshContext=true;return a};
 const arm=async(t,a)=>{if(await p.locator('#prepare-task').inputValue()!==t)await choose(p,'prepare-task',t);if(await p.locator('#prepare-arm').inputValue()!==a)await choose(p,'prepare-arm',a);return save('prepare '+t+' '+a,{task:t,arm:a,command:new RegExp('--task '+t+' --arm '+a+' ')})};
 const selected=async(id,task)=>{const e=await save('trial '+id,{selection:new RegExp('^'+id+' ·'),raw:'runs/'+id+'.json',empty:false});if(task)assert.equal(e.prompt,'task-'+task+'.html');return e};
 try{
 await goto(p);r.touch=await p.evaluate(()=>({points:navigator.maxTouchPoints,touch:'ontouchstart'in window}));await hit(p,p.locator('#skill-search'));await p.keyboard.type('Productive UI',{delay:14});await hit(p,link(p,'Recording regions · candidate (3)'));await selected('seventh-h05',sound);
 await choose(p,'run-select','seventh-h04');await selected('seventh-h04',pay);await restore('dropdown with explicit historical release');
 await tab(p,'conditions');await save('release installs current skill',{task:pay,arm:prod});await arm(sound,oil);await arm(paint,prod);await arm(pay,'abe-ui-ux');await arm(paint,'interface-design');await tab(p,'runs');await save('unpublished after multiple changes',{selection:null,empty:true,raw:null});await restore('empty results');if(w===320)await shot(p,'empty-320');
 await hit(p,link(p,'Prepare a comparison'));await save('return from empty',{task:paint,arm:'interface-design'});await restore('empty prepared');await arm(paint,none);await tab(p,'runs');await selected('seventh-h09',paint);
 await tab(p,'blind');await save('blind task follows no skill',{task:paint});await restore('blind choice');
 for(const [i,t] of tasks.entries()){
 if(await p.locator('#blind-task').inputValue()!==t)await choose(p,'blind-task',t);
 const viewport=w===1440?'desktop':w===390?'mobile':'short';if(await p.locator('#blind-viewport').inputValue()!==viewport)await choose(p,'blind-viewport',viewport);
 if(await p.locator('#blind-state').inputValue()!=='active')await choose(p,'blind-state','active');
 let tries=0,items;
 const images=()=>p.locator('img:visible').evaluateAll(es=>es.map(e=>({src:e.getAttribute('src'),alt:e.alt,w:e.naturalWidth,h:e.naturalHeight})));
 for(;;){await p.waitForFunction(()=>!document.body.innerText.includes('Loading both previews')&&[...document.images].filter(e=>e.offsetWidth&&e.naturalWidth).length===2);items=await images();if(w!==320||t!==sound||items.some(e=>e.src.includes('h32-'))||tries>=40)break;await hit(p,p.locator('#shuffle'));tries++}
 const pre=(await body(p)).split('Export my votes').at(-1).split('Reveal runs')[0].trim();const pair={t,items,pre,tries};r.pairs.push(pair);
 assert.equal(items.length,2);assert.ok(items.every(e=>e.w===w&&e.h===r.height&&!/productive|oil.ui|skill|seventh-/i.test(e.alt)));assert.doesNotMatch(pre,/productive ui|oil ui|additional skill|seventh-h/i);
 if(t===sound&&w===320){assert.ok(items.some(e=>e.src.includes('h32-')));assert.match(pre,/step 5 blocked/)}
 if((w===320&&t===sound)||(w===1440&&t===paint)||(w===390&&t===pay)){await p.locator('img:visible').first().scrollIntoViewIfNeeded();await wait(p);await shot(p,'pair-'+w)}
 for(let n=0;n<2;n++)await hit(p,button(p,'Tie').nth(n));await hit(p,p.locator('#reveal'));pair.after=(await body(p)).split('Export my votes').at(-1).split('Which is easier')[0].trim();
 for(const item of items)assert.ok(pair.after.includes('seventh-'+item.src.split('/').at(-1).split('-')[0]));
 await save('blind '+t,{task:t});if(i===0){await tab(p,'conditions');await save('Run from blind',{task:t});await tab(p,'blind')}
 }
 await tab(p,'runs');await save('blind to results',{prompt:'task-'+paint+'.html',empty:false});await tab(p,'conditions');
 for(const t of ['sixth-heat-sheet','heat-sheet','sixth-label-sheet','label-sheet','sixth-graph-notes','graph-notes','audio-regions',sound]){await arm(t,none);await tab(p,'runs');const pub=await save('family '+t,{empty:false,selection:/No (skill|additional skill|added skill)/i});assert.equal(pub.prompt,'task-'+t+'.html');await tab(p,'blind');await save('blind family',{task:t});await tab(p,'conditions')}
 await arm('queue',none);await tab(p,'runs');await selected('queue-no-skill-1');await choose(p,'run-select','queue-baseline');await selected('queue-baseline');await tab(p,'conditions');await save('fixture prepares queue',{task:'queue',arm:none});await tab(p,'runs');await selected('queue-baseline');
 await goto(p,'?view=results&run=seventh-h32&task=seventh-image-compare&arm=abe-ui-ux');await selected('seventh-h32',sound);await restore('run beats inconsistent fields');await tab(p,'conditions');await save('explicit run to prepare',{task:sound,arm:prod});
 await goto(p,'?view=conditions&task=seventh-image-compare&arm=productive-ui');await restore('direct prepare');await tab(p,'runs');await selected('seventh-h03',paint);await restore('direct results');r.done=true;
 }catch(e){r.stopped={error:e.message,where:e.stack.split('\n').slice(-4),last:await snap(p)}}
 finally{await c.close();write(pathPre,info);log(w,r.done,r.route.length,r.errors,r.stopped)}
}
async function preliminary(){info.browser=B.version();info.started=new Date().toISOString();await Promise.all([1440,390,320].map(first));info.finished=new Date().toISOString();write(pathPre,info)}


const read=(f)=>fs.readFileSync(path.join(root,f),'utf8'),json=f=>JSON.parse(read(f)),pub=id=>json('docs/arena/runs/'+id+'.json');
const records=[['seventh-h04',pay,prod],['seventh-h32',sound,prod],['seventh-h03',paint,prod]];
async function cli(){
 const c=await ctx(),p=await c.newPage(),a=[];await c.grantPermissions(['clipboard-write','clipboard-read'],{origin:new URL(home).origin});
 const cohort='independent-arena-7-'+Date.now();
 for(const [run,task,skill] of [records[0],['seventh-h08',sound,oil],['seventh-h09',paint,none]]){
 await goto(p,'?view=results&run='+run);await tab(p,'conditions');const current=await snap(p);assert.equal(current.task,task);assert.equal(current.arm,skill);
 await hit(p,button(p,'Copy'));await p.getByText('Command copied.',{exact:true}).waitFor({state:'visible'});
 const clipboard=await p.evaluate(()=>navigator.clipboard.readText());assert.equal(clipboard,current.command);const id=cohort+'-'+task;
 const actual=clipboard.replace(/--id \S+/,'--id '+id).replace(/--cohort \S+/,'--cohort '+cohort);
 const args=actual.split(' ');assert.deepEqual(args,['node','scripts/arena-run.mjs','prepare','--task',task,'--arm',skill,'--id',id,'--cohort',cohort]);
 const stdout=child.execFileSync(args[0],args.slice(1),{cwd:root,encoding:'utf8'});const rel='.artifacts/arena/'+id,meta=json(rel+'/run.json'),domain=task.slice(8),judge='arena/transfer-seventh/judging/'+domain+'/REVIEW.md',brief=read(rel+'/candidate/TASK.md');
 const record={run,current,clipboard,actual,stdout,dir:rel,meta,brief:brief.slice(0,300),judge:read(judge).slice(0,240),workdirContents:fs.readdirSync(path.join(root,rel,'candidate'))};a.push(record);write('commands.json',a);
 assert.deepEqual([meta.task,meta.arm,meta.id,meta.cohort,meta.status,meta.prompt,meta.split,meta.candidate],[task,skill,id,cohort,'prepared','arena/transfer-seventh/inputs/'+domain+'/TASK.md','public-practice',rel+'/candidate']);
 assert.equal(brief,read(meta.prompt));assert.equal(meta.entry,task===pay?'index.html':'product/index.html');if(task!==pay)assert.ok(fs.existsSync(path.join(root,meta.candidate,meta.entry)));assert.equal(meta.budget.seconds,900);assert.equal(meta.budget.enforced,false);assert.equal(meta.generation.totalTokens,null);
 const registry=json('arena/competitors.json').arms.find(e=>e.id===skill);assert.equal(meta.skillSource,registry.source);assert.ok(stdout.includes(registry.setup));assert.ok(stdout.includes(judge));assert.equal(current.judge,'cat '+judge);log(actual,stdout,record.brief.slice(0,95),meta.skillSource);
 }
 await c.close()
}


async function follow(p,anchor){let [response]=await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded',timeout:18000}),anchor.click({timeout:11000})]);await wait(p);return response}
const pickRun=async(p,id)=>{await goto(p,'?view=results&run='+id);await p.locator('#run-select').waitFor({state:'visible'})};
async function links(){
 const local=[],external=[],errors=[];
 const save=()=>write(process.env.LINKS||'links.json',{when:new Date().toISOString(),home,local,external,errors});
 async function openExt(id,name){
 const c=await ctx(),p=await c.newPage(),item={id,name};external.push(item);
 try{await pickRun(p,id);if(name==='miniPaint license')await follow(p,link(p,/Receipts, recording/));
 const a=link(p,name);item.href=await a.getAttribute('href');const rel=item.href.split('/main/').at(-1);item.local=rel;const st=fs.statSync(path.resolve(root,rel));item.counterpart=st.isFile()?'file':'directory';
 if(st.isFile()){const f=read(rel);item.localFirstLine=f.trim().split('\n')[0].slice(0,130);if(name==='miniPaint license'){assert.ok(item.href.endsWith('/MIT-LICENSE.txt'));assert.match(f,/permission is hereby granted/i)}else if(name==='Evaluation method')assert.deepEqual(JSON.parse(f).tasks,tasks.map(t=>t.slice(8)));else if(name==='Blocked step details')assert.equal(JSON.parse(f).error.step,5)}
 else {assert.ok(fs.existsSync(path.resolve(root,rel,'index.html')));item.localFirstLine=read(rel+'/index.html').trim().slice(0,100)}
 if(name==='Original source')assert.equal(item.href,pub(id).publication.preservedOriginal);
 const r=await follow(p,a);item.status=r?.status();item.title=await p.title();item.actualURL=p.url();
 }catch(e){item.error=e.message.slice(0,460)}finally{await c.close();save();log('external',id,name,item.status,item.counterpart,item.error||'')}
 }
 async function openProduct(id,t){
 const c=await ctx(),p=await c.newPage(),item={id,t};local.push(item);p.on('pageerror',e=>errors.push([id,e.message]));
 try{await pickRun(p,id);const trial=pub(id);await hit(p,p.getByText('Run conditions and provenance',{exact:true}));item.provenance=(await body(p)).split('Run conditions and provenance').at(-1).split('Generation notes')[0].trim();
 const r=await follow(p,link(p,'Raw observations'));const j=await r.json();assert.equal(r.status(),200);assert.deepEqual(j,trial);item.raw=[p.url(),j.task,j.arm,j.condition,j.entry,j.generation,j.timing.workingSeconds,j.timing.elapsedSeconds,j.timing.method,j.summary];assert.equal(j.task,t);if(id==='seventh-h03'){item.license=j.licenses.find(k=>k.name==='miniPaint');assert.ok(item.license.source.endsWith('/MIT-LICENSE.txt'));assert.match(read(item.license.source.split('/main/').at(-1)),/permission is hereby granted/i)}
 await pickRun(p,id);const brief=await follow(p,link(p,'Task prompt'));assert.equal(brief.status(),200);assert.equal(new URL(p.url()).pathname.split('/').at(-1),'task-'+t+'.html');item.brief=[p.url(),(await body(p)).slice(0,280),await link(p,'Original prompt').getAttribute('href')];assert.ok(item.brief[2].endsWith(j.prompt));assert.equal(await link(p,'Run this task').getAttribute('href'),'./?view=conditions&task='+t);
 await pickRun(p,id);const product=await follow(p,link(p,'Open isolated preview'));item.preview=[p.url(),product.status()];assert.equal(product.status(),200);assert.ok(p.url().endsWith(j.source));await p.waitForLoadState('load');await p.waitForTimeout(700);item.title=await p.title();item.open=(await body(p)).slice(0,360);
 if(t===pay){await hit(p,button(p,/PAY-902/).first());item.interaction=(await body(p)).split('\n').filter(s=>/PAY-902|Print edition|Allocate|Ari Lee|175/.test(s)).slice(-9);assert.match(item.open,/receipts/i)}
 if(t===sound){await hit(p,button(p,/Select R03/).first());await hit(p,p.locator('#detail'));item.interaction=(await body(p)).split('\n').filter(s=>/Edit region|Bell|R03|End|Start|Cancel/.test(s)).slice(-14);assert.match((await body(p)),/Cancel/)}
 if(t===paint){await hit(p,role(p,'menuitem','File'));item.interaction=(await body(p)).split('\n').filter(s=>/Open|Save|Export|Pin before|PNG/.test(s)).slice(0,15);assert.match((await body(p)),/Save/);assert.match(item.open,/Pin before/)}
 item.ok=true;
 }catch(e){item.error=e.message.slice(0,600)}finally{await c.close();save();log('local',id,item.ok,item.error||'',item.interaction)}
 }
 await Promise.all(records.map(([id,t])=>openProduct(id,t)));
 for(const [id] of records)await Promise.all(['Evaluation method','Original source'].map(name=>openExt(id,name)));
 await Promise.all([openExt('seventh-h03','miniPaint license'),openExt('seventh-h32','Blocked step details')]);
 await Promise.all(['Follow-up observation','Repair evidence'].map(n=>openExt('fifth-f03',n)));
 save()
}


async function discovery(){
 const attempts=[];
 for(const w of [320,390,1440]){
 const c=await ctx(w),p=await c.newPage(),a={w,observed:[]};attempts.push(a);
 async function observe(label){
 await p.waitForTimeout(380);
 const measures=await p.evaluate(()=>{
 const read=e=>e?{top:Math.round(e.getBoundingClientRect().top),height:Math.round(e.getBoundingClientRect().height),visibleHere:e.getBoundingClientRect().bottom>0&&e.getBoundingClientRect().top<innerHeight}:null;
 const e=document.querySelector('#run-select');return {url:location.search,height:innerHeight,scrollY,docHeight:document.documentElement.scrollHeight,active:document.activeElement?.id||document.activeElement?.tagName,dropdown:read(e),selected:e.selectedOptions[0]?.text??null,empty:read(document.querySelector('#run-content .empty h2')),prepare:read(document.querySelector('#run-content .empty a')),topSummary:[...document.querySelectorAll('h1,h2,h3')].filter(e=>e.offsetWidth&&read(e).visibleHere).map(e=>e.innerText).slice(0,5)}
 });a.observed.push({label,...measures});log(w,label,measures.scrollY,measures.dropdown.top,measures.selected,measures.empty?.top,measures.prepare?.top,measures.topSummary)
 }
 await goto(p,'?view=results&run=seventh-h32');await observe('run anchor');
 await tab(p,'conditions');await choose(p,'prepare-task',paint);await choose(p,'prepare-arm','interface-design');await tab(p,'runs');await observe('results after several changes');
 if(w===320)await shot(p,'result-top-320');
 await p.reload();await observe('after reload');
 const el=link(p,'Prepare a comparison');await el.scrollIntoViewIfNeeded();await wait(p);if(w===320)await shot(p,'result-empty-320');
 await hit(p,el);await p.locator('#prepare-task').waitFor({state:'visible'});a.returned=await snap(p);
 await choose(p,'prepare-arm',prod);await tab(p,'runs');await observe('published via tabs');
 await goto(p,'?view=results&task=seventh-image-compare&arm=productive-ui');await observe('published direct task arm');
 await c.close();
 }
 write('discovery.json',attempts)
}


async function audit(){
 const result=json('arena/transfer-seventh/results.json'),mapping=json('arena/transfer-seventh/preview-sources.json'),proto=json('arena/transfer-seventh/protocol.json'),flows=JSON.parse(fs.readFileSync(file(process.env.PRE||'retry1.json')));
 const audit={time:new Date().toISOString(),source:'docs/arena',request:[proto.model,proto.reasoning],conditions:proto.conditions,expected:proto.plannedSubmissions,publicTrials:[],issues:[],pairs:[],reported:result.rawCoreStatusCounts,designated:result.designatedViewportStatusCounts,usage:result.usage,examples:[]};
 const check=(pass,e)=>{if(!pass)audit.issues.push(e)};
 for(const t of result.timing){
 const id='seventh-'+t.id,j=pub(id),core=result.coreObservations.filter(row=>row.id===t.id),images=mapping.filter(m=>m.id===id);
 const v={id,task:j.task,condition:j.condition,trial:j.repetition,summary:j.summary,reportedModel:j.environment?.model??null,reportedEffort:j.environment?.reasoning??null,requestedModel:j.model,requestedEffort:j.modelSettings,working:j.timing.workingSeconds,elapsed:j.timing.elapsedSeconds,tokens:j.generation.totalTokens,cost:j.generation.costUSD};
 audit.publicTrials.push(v);
 check(j.task==='seventh-'+core[0].task&&j.condition===core[0].condition&&j.repetition===core[0].repetition,id+' trial');
 check(core.length===12&&j.checks.length===12&&core.every(row=>j.checks.some(ch=>ch.key===row.check&&ch.status===({pass:'passed',fail:'failed'})[row.status])),id+' checks');
 check(j.timing.workingSeconds===t.workingSeconds&&j.timing.elapsedSeconds===t.elapsedSeconds&&j.generation.totalTokens===null&&j.generation.costUSD===null&&j.timing.actualTokens===null&&j.timing.costUSD===null,id+' timing and usage');
 check(j.budget.seconds===900&&j.budget.enforced===false&&j.model===proto.model&&j.modelSettings===proto.reasoning,id+' conditions');
 check(images.length===6&&images.every(e=>e.task===j.studyTask&&e.repetition===j.repetition),id+' images');
 if(j.studyTask==='image-compare')check(j.licenses.some(l=>l.name==='miniPaint'&&l.source.endsWith('/MIT-LICENSE.txt')),id+' license');
 }
 for(const domain of proto.tasks)for(const condition of proto.conditions)check(audit.publicTrials.filter(e=>e.task==='seventh-'+domain&&e.condition===condition).map(e=>e.trial).sort().join()==='1,2,3',domain+condition);
 for(const r of flows.runs)for(const a of r.pairs){
 let pair={width:r.width,t:a.t,images:[],hidden:!/(productive ui|oil ui|No additional skill|seventh-h)/i.test(a.pre),after:a.after};
 for(const e of a.items){const m=mapping.find(n=>n.published==='docs/arena/'+e.src);const trial=pub(m.id);pair.images.push({m,label:trial.armName,condition:trial.condition});
 check(trial.task===a.t&&m.task===trial.studyTask&&m.state==='active'&&m.viewport[0]===r.width&&a.after.includes(m.id)&&a.after.includes(trial.armName),'pair '+m.id)}
 check(pair.hidden&&pair.images[0].condition!==pair.images[1].condition&&pair.images[0].m.repetition===pair.images[1].m.repetition,'blind '+r.width+' '+a.t);audit.pairs.push(pair)
 }
 const h32=mapping.find(e=>e.id==='seventh-h32'&&e.state==='active'&&e.viewport[0]===320),blocked=json(path.dirname(h32.original)+'/observed.json');audit.blocked={public:h32,raw:blocked.steps.at(-1)};check(blocked.status==='blocked'&&blocked.error.step===5&&h32.original.endsWith('/first-blocked.png')&&fs.existsSync(path.join(root,h32.original))&&h32.note.includes('10670')&&blocked.error.message.includes('10670'),'blocked');
 write('audit.json',audit);
 const c=await ctx(),p=await c.newPage();
 for(const id of ['seventh-h08','seventh-h32','audio-regions-baseline-1','queue-v08-stitch-skills-1','queue-v08-productive-ui-visual-1','fifth-f03','queue-baseline']){
 await pickRun(p,id);const excerpt=(await p.locator('#run-content').innerText()),s=await snap(p),row={id,excerpt:excerpt.slice(0,540),selection:s.selection};audit.examples.push(row);
 if(id==='seventh-h08')check(excerpt.includes('Needs repair')&&excerpt.includes('11 / 12')&&excerpt.includes('SR02'),'failed status');
 if(id==='seventh-h32')check(excerpt.includes('Short phone · step 5 blocked'),'blocked label');
 if(id==='audio-regions-baseline-1')check(excerpt.includes('10 unassessed')&&excerpt.includes('Partial review'),'partial review');
 if(id==='queue-v08-stitch-skills-1')check(excerpt.includes('Service unavailable'),'unavailable');
 if(id==='queue-baseline')check(/Original fixture/i.test(s.selection)&&pub(id).arm==='fixture-baseline','fixture identity');
 if(id==='fifth-f03'){const j=pub(id);row.followUp=j.followUp;check(excerpt.includes('first build lost canvas focus')&&excerpt.includes('v29')&&j.followUp.correctedSource!==j.source&&await link(p,'Open corrected preview').getAttribute('href')===j.followUp.correctedSource,'corrected preview');}
 if(id==='queue-v08-productive-ui-visual-1'){
 row.rawArm=pub(id).arm;await tab(p,'conditions');row.preparation=await snap(p);await p.reload();await wait(p);row.reloaded=await snap(p);await tab(p,'runs');row.back=await snap(p);
 check(row.rawArm==='productive-ui-visual-direction-feedback'&&row.preparation.arm===prod&&row.reloaded.arm===prod&&row.back.selection===s.selection,'historical arm');
 }
 }
 await pickRun(p,'seventh-h32');await follow(p,link(p,/Receipts, recording/));const text=await body(p);audit.study={head:text.slice(0,940),method:text.slice(-2620),links:await p.locator('a[href*="run=seventh-"]').evaluateAll(es=>es.map(e=>e.getAttribute('href')))};check(audit.publicTrials.every(j=>audit.study.links.some(l=>l.endsWith('run='+j.id))),'study trial links');await c.close();
 const nc=await ctx(320),q=await nc.newPage();await goto(q,'?view=blind&run=seventh-h32');await choose(q,'blind-state','active');await choose(q,'blind-viewport','short');for(let k=0;k<50;k++){await q.waitForFunction(()=>!document.body.innerText.includes('Loading both previews')&&[...document.images].filter(e=>e.offsetWidth&&e.naturalWidth).length===2);const b=q.locator('img:visible[src*="h32-320x480-active"]');if(await b.count()){const label=q.getByText(/^[AB] · step 5 blocked$/).first();if(await label.count())await label.evaluate(e=>e.scrollIntoView({block:'start'}));else await b.evaluate(e=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-43));await wait(q);await shot(q,'blocked-320');audit.blocked.blindText=(await body(q)).split('Export my votes').at(-1).split('Which is easier')[0];break}await hit(q,q.locator('#shuffle'))}
 await nc.close();write('audit.json',audit);log('audit',audit.issues,'counts',audit.publicTrials.length,audit.pairs.length,audit.reported,audit.designated);log(audit.examples.map(e=>[e.id,e.excerpt.slice(0,138)]),audit.blocked)
}


async function continuous(){
 const logs=[];for(const w of [320,390,1440]){
 const c=await ctx(w),p=await c.newPage();await pickRun(p,'seventh-h32');await tab(p,'conditions');
 const trail=[await snap(p)];for(const [field,t] of [['task',pay],['arm',oil],['task',paint],['arm','interface-design']]){await choose(p,'prepare-'+field,t);trail.push(await snap(p))}
 await tab(p,'runs');const empty=await snap(p);assert.ok(empty.empty&&!empty.selection&&!empty.raw);assert.ok(empty.back.includes('task='+paint)&&empty.back.includes('arm=interface-design'));
 const a=link(p,'Prepare a comparison');const before=await a.boundingBox();if(w===1440)await p.keyboard.press('End');await hit(p,a,w===1440);const actual=await snap(p);assert.equal(actual.task,paint);assert.equal(actual.arm,'interface-design');logs.push({w,trail,empty,buttonBeforeScroll:before,actual});
 await c.close();
 }write('continuous.json',logs);log('uninterrupted returning conditions',logs.map(e=>[e.w,e.actual.task,e.actual.arm]));
}
async function runGroup(){
 const commands={flows:preliminary,discovery,continuous,links,cli,audit};
 const list=process.argv.length>2?process.argv.slice(2):['flows','discovery','continuous','links','audit'];
 for(const n of list){await commands[n]()}
}
serve(runGroup).catch(e=>{console.error(e);process.exitCode=1})

