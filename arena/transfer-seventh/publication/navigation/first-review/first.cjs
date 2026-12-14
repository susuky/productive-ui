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
 let s=await p.evaluate(()=>{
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
const pathPre=process.env.PRE||'preliminary.json';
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

serve(preliminary).catch(e=>{console.error(e);process.exitCode=1});
