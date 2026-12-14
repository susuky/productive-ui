const fs=require('node:fs'),{chromium}=require('playwright'),srv=require('child_process').spawn('/usr/bin/python3',['-m','http.server','18942','--bind','127.0.0.1','-d','../../../docs'],{stdio:'ignore'}),log=console.log;
const local='http://127.0.0.1:18942/arena/',live='https://susuky.github.io/productive-ui/arena/',sizes=[[1440,900],[390,640],[320,480]],wait=n=>new Promise(r=>setTimeout(r,n)),write=(f,s)=>fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s,null,2));
async function check(){
let b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
try{for(let source of ['local','live']){let base=source==='live'?live:local;
let ctx=async(i=0,script=true)=>await b.newContext({viewport:{width:sizes[i][0],height:sizes[i][1]},isMobile:i>0,hasTouch:i>0,javaScriptEnabled:script,locale:'en-US'});

const targets=['sixth-heat-sheet','sixth-label-sheet','sixth-graph-notes'],old=targets.map(s=>s.slice(6)),names=['Swim heats','Label sheet editing','Graphviz review','Heat Sheet','Label Sheet','Graphviz reading notes'];
let result={source,started:new Date(),tables:{},runs:[],legacy:[],failures:[],prompts:[],assets:[]},save=()=>write('grid-'+source+'.json',result),check=(condition,tag,actual)=>{if(!condition){log('ISSUE',source,tag,actual);result.failures.push({tag,actual})}};
let c=await ctx(0,false),p=await c.newPage();p.setDefaultTimeout(10000);
let res=await p.goto(base+'?view=results&run=sixth-g12',{waitUntil:'domcontentloaded',timeout:25000});result.pageStatus=res.status();result.modified=res.headers()['last-modified'];
for(let [i,task] of [...targets,...old].entries()){
let t=p.getByRole('table',{name:names[i]+' task checks',exact:true});let runs=await t.locator('a[href^="runs/"]').evaluateAll(as=>as.map(l=>l.getAttribute('href').split('/').at(-1).slice(0,-5)));
let select=await p.locator('a[href="task-'+task+'.html"]').evaluateAll(as=>as.filter(l=>l.offsetWidth).map(l=>[l.textContent,l.getAttribute('href')]));
let links=await p.locator('a[href*="task='+task+'"]').evaluateAll(as=>as.filter(l=>l.offsetWidth).map(l=>l.getAttribute('href')));
let study=await p.locator('a[href="transfer-'+(i<3?'sixth':'second')+'-study.html#'+old[i%3]+'"]').count();
result.tables[task]={runs,select,links,study};check(runs.length===12,task+' table',runs.length);check(study>=1&&select.length>=1,task+' static prompt/study',{study,select});
if(i<3)check(links.some(s=>s.includes('view=blind'))&&links.some(s=>s.includes('view=conditions')),task+' static blind/reproduce',links)
}
log(source,'static',Object.entries(result.tables).map(([k,t])=>[k,t.runs.length,t.runs[0],t.links.length]));save();await c.close();
c=await ctx();p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>result.failures.push({tag:'page',actual:e.message}));await p.goto(base+'?view=results&run=sixth-g12',{waitUntil:'domcontentloaded',timeout:25000});await p.locator('#run-select:visible').waitFor();
let opts=await p.locator('#run-select option').evaluateAll(ls=>ls.map(l=>[l.textContent.split(' ·')[0].trim(),l.value]));let all=Object.fromEntries(opts),ids=Object.keys(all).filter(id=>/^sixth-g\d\d$/.test(id));check(ids.length===36,'sixth run select length',ids.length);
for(let task of [...targets,...old]){
let t=result.tables[task],ix=targets.includes(task);let selected=(ix?t.runs:t.runs.slice(0,1));
for(let id of selected){if(!(id in all)){check(false,id+' in options',task);continue}
 await p.locator('#run-select').selectOption(all[id]);await wait(80);
 let view=await p.evaluate(()=>{let links=Array.from(document.querySelectorAll('a[href]')).filter(l=>l.offsetWidth&&l.offsetHeight),link=s=>links.find(a=>a.textContent.trim()===s)?.getAttribute('href');return {url:location.href,prompt:link('Task prompt'),method:link('Evaluation method'),preview:link('Open isolated preview'),raw:link('Raw observations'),images:links.filter(l=>/\.(webp|png|jpg)$/.test(l.href)).map(a=>a.href)}});
 let g=id.substring(6);check(view.prompt==='task-'+task+'.html',id+' task',view.prompt);check(view.raw==='runs/'+id+'.json',id+' raw',view.raw);check(view.method?.includes('/transfer-'+(ix?'sixth':'second')+'/'),id+' method',view.method);
 if(ix){check(view.preview==='candidates/'+id+'/index.html',id+' preview',view.preview);let expect=sizes.flatMap(([w,h])=>['initial','active'].map(state=>'/'+g+'-'+w+'x'+h+'-'+state+'.webp'));check(expect.every(infix=>view.images.some(src=>src.endsWith(infix))),id+' image links',view.images);result.runs.push({id,task,...view})}else result.legacy.push({id,task,...view})
}save()}
check(result.runs.length===36,'runs compared',result.runs.length);log(source,'run selection',result.runs.length,'failures',result.failures.length);save();
for(let [i,task] of targets.entries()){let dest=new URL('task-'+task+'.html',base);let r=await p.goto(dest.href,{waitUntil:'domcontentloaded',timeout:20000});let body=(await p.locator('body').innerText()).replace(/\s+/g,' '),text=fs.readFileSync('cli/.artifacts/arena/isolated-'+old[i]+'/candidate/TASK.md','utf8').split('\n\n')[1].slice(0,95);let ok=body.includes(text);result.prompts.push({task,heading:(await p.locator('h1').first().textContent()),status:r.status(),actualFirstLine:text,ok});check(ok,task+' actual prompt',body.slice(0,115))}save();
let queue=[...new Set(result.runs.flatMap(r=>r.images.filter(x=>x.includes('/transfer-sixth/'))))];check(queue.length===216,'asset count',queue.length);let fetchAsset=async()=>{let q=await c.newPage();while(queue.length){let url=queue.shift(),rec={url};try{let response=await q.goto(url,{waitUntil:'load',timeout:14000});rec.status=response.status();rec.size=await q.evaluate(()=>{let el=document.images[0];return [el?.naturalWidth,el?.naturalHeight].join('x')});rec.ok=rec.status===200&&url.includes('-'+rec.size+'-')}catch(e){rec.ok=false;rec.error=e.message.slice(0,150)}
result.assets.push(rec);check(rec.ok,'preview decode',rec);if(!(result.assets.length%12))save()}
await q.close()};await Promise.all(Array.from({length:5},fetchAsset));result.finished=new Date();save();log(source,result.assets.length,result.failures.length);await c.close()
}}finally{await b.close()}}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
