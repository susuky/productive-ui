const {chromium}=require('playwright'),fs=require('fs')
const {LIVE,OUT,W,R}=process.env, base=new URL('.',LIVE)
const read=f=>JSON.parse(fs.readFileSync('arena/transfer-ninth/'+f+'.json'))
const links=sel=>Array.from(document.querySelectorAll(sel),a=>[a.textContent.trim().slice(0,100),a.href])
;(async()=>{const b=await chromium.launch();let runs=[],entries=[],linksMap=new Map(),all=[]
const add=(pairs,from)=>{for(let [label,url] of pairs){if(!url)continue;let x=linksMap.get(url)||{url,labels:[],from:[]};if(!x.labels.includes(label))x.labels.push(label);if(!x.from.includes(from))x.from.push(from);linksMap.set(url,x)}}
const record=(name,d)=>fs.writeFileSync(OUT+'/'+name+'.json',JSON.stringify(d,null,2)+'\n')
try{
const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();p.setDefaultTimeout(18000);
const status=(await p.goto(LIVE)).status();const study=await p.evaluate(links,'a[href*="ninth"],a[href*="github.com"]')
const trials=study.filter(([t,h])=>h.includes('&run=ninth-'))
add(study,'study')
for(let [_,url]of study.filter(([t,h])=>h.includes('task-ninth-'))){await p.goto(url);add(await p.evaluate(links,'a[href]'),url.split('/').pop())}
console.log(status,trials.length)
const groups=[...trials]
async function worker(){const q=await c.newPage();q.setDefaultTimeout(22000)
while(groups.length){let [,url]=groups.shift(),id=new URL(url).searchParams.get('run'),r={id,url}
try{r.http=(await q.goto(url,{waitUntil:'domcontentloaded'})).status();await q.locator('#run-content .summary h2 a').waitFor()
const info=await q.evaluate(()=>{let Q=s=>document.querySelector('#run-content '+s);return {title:Q('.summary h2 a').textContent,metadata:Q('.summary .meta').innerText,score:Q('.summary .score').innerText,entry:Q('.summary h2 a').href,checks:document.querySelectorAll('#run-content table tbody tr').length,selected:document.querySelector('#run-select').selectedOptions[0].textContent,over:document.documentElement.scrollWidth-innerWidth}})
Object.assign(r,info)
const pairs=await q.evaluate(links,'#run-content a[href]');add(pairs,id);const by=n=>pairs.find(([t])=>t==n)?.[1];r.raw=by('Raw observations');r.isolated=by('Open isolated preview');r.source=by('Original source');r.rebuild=by('Rebuild source');r.correction=by('Open corrected preview')||null;
let res=await c.request.get(r.raw);r.rawHTTP=res.status();r.rawType=res.headers()['content-type'];if(!r.rawType.includes('json')){r.rawURL=res.url();r.rawStart=(await res.text()).slice(0,80)}else{
const raw=await res.json();r.rawDetails={id:raw.id,task:raw.task,condition:raw.condition,repetition:raw.repetition,summary:raw.summary,checks:raw.checks.map(t=>[t.key,t.status]),generation:raw.generation,needsRepair:raw.followUp?.requiresRepair,correctedSource:raw.followUp?.correctedSource,licenses:raw.licenses,original:raw.publication?.preservedOriginal}
all.push(raw)
const extra=[];for(let [k,v] of Object.entries(raw)){if(typeof v=='string'&&v.startsWith('https:'))extra.push([k,v])}
for(let l of raw.licenses||[])extra.push(['License '+l.name,l.source]);for(let l of raw.checks)extra.push(['Check data',l.source])
for(let [k,v] of Object.entries({...raw.publication,...raw.followUp,...raw.screenshots,...Object.fromEntries(Object.entries(raw.activeScreenshots||{}).map(([k,v])=>[k+'Active',v]))})){if(typeof v=='string'&&v.startsWith('https:'))extra.push([k,v])}
add(extra,id)
}
for(let [type,h]of [['first',r.entry],['corrected',r.correction]]){if(!h)continue;let a={type,id,url:h},errors=[];let err=e=>errors.push(e.message);q.on('pageerror',err)
try{let z=await q.goto(h,{waitUntil:'load'});await q.waitForTimeout(240);Object.assign(a,{status:z.status(),page:q.url(),title:await q.title(),content:(await q.locator('body').innerText()).slice(0,190),controls:await q.locator('button:visible, input:visible, canvas:visible').count(),errors})}catch(e){a.error=e.message}
q.off('pageerror',err);entries.push(a)}
}catch(e){r.error=e.message}
runs.push(r);if(runs.length%6===0)console.log(runs.length,entries.length,id,r.rawHTTP,r.error||'')
}await q.close()}
await Promise.all([worker(),worker(),worker()])
let d=read('follow-up/manifest')
for(let row of d.rows){for(let k of ['patch','review','reviewData','archive','freeze'])add([[k,'https://github.com/susuky/productive-ui/blob/main/arena/transfer-ninth/'+row[k]]],row.id)}
for(let s of ['prepare-corrected.py','prepare-editable.py','publication/editable-sources.json','publication/public-rebuild/package.json','follow-up/manifest.json','inputs/svg/inputs/asciiflow-upstream/client/public/fonts/LICENSE.md'])add([['source','https://github.com/susuky/productive-ui/blob/main/arena/transfer-ninth/'+s]],'recipe')
}finally{record('record-entries',runs);record('products',entries);record('link-map',[...linksMap.values()]);fs.writeFileSync(W+'/raw.json',JSON.stringify(all))
console.log('rows',runs.length,entries.length,linksMap.size,runs[0],entries.filter(r=>r.error||r.errors?.length||!r.controls).slice(0,4));await b.close()}})()
