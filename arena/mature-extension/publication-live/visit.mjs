import {chromium} from 'playwright';import fs from 'node:fs'
const [tag,base]=process.argv.slice(2), dir=process.env.A+'/'+tag;fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--disable-gpu']})
const results=[], links=new Set()
const write=()=>{fs.writeFileSync(dir+'/visits.json',JSON.stringify(results,null,2));fs.writeFileSync(dir+'/links.json',JSON.stringify([...links].sort(),null,2))}
for(const [width,height] of [[1440,900],[390,640],[320,480]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500,deviceScaleFactor:1,acceptDownloads:true});p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(45000)
 const s={width,height,observations:[],faults:[],errors:[]};results.push(s)
 p.on('pageerror',e=>s.errors.push([p.url(),e.message]))
 p.on('response',r=>{if(r.status()>=400)s.errors.push([r.url(),r.status()])})
 const L=sel=>p.locator(sel).first(), tap=async loc=>width<500?await loc.tap():await loc.click(), link=label=>p.getByRole('link',{name:label,exact:true}).first()
 const record=async(name,focus,extra={})=>{if(focus)await focus.scrollIntoViewIfNeeded();await p.waitForTimeout(170);await p.screenshot({path:dir+'/'+width+'-'+name+'.png'});const snapshot=await p.evaluate(()=>({url:location.href,title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content,description:document.querySelector('meta[name=description]')?.content,og:document.querySelector('meta[property="og:url"]')?.content,lang:document.querySelector('pre[lang]')?.lang,inner:innerWidth,scroll:document.documentElement.scrollWidth,top:scrollY,active:document.activeElement?.id,search:document.querySelector('#skill-search')?.value,filter:document.querySelector('#skill-focus')?.value,coverage:document.querySelector('#skill-coverage')?.value,run:document.querySelector('#run-select')?.selectedOptions[0]?.innerText,view:[...document.querySelectorAll('button[aria-pressed=true]')].map(k=>k.id),tables:[...document.querySelectorAll('.table-scroll')].slice(0,4).map(t=>[t.clientWidth,t.scrollWidth])}));s.observations.push({name,...snapshot,...extra});if(snapshot.inner<snapshot.scroll)s.faults.push([name,'overflow',snapshot]);write()}
 const collect=async selector=>{for(let url of await p.locator(selector).evaluateAll(nodes=>nodes.map(a=>a.href||a.src)))if(url)links.add(url)}
 const pick=async id=>{let value=await L('#run-select').evaluate((s,id)=>[...s.options].find(o=>o.textContent.startsWith(id+' '))?.value,id);if(value===undefined)throw Error('No option '+id);await L('#run-select').selectOption(value); await L('#run-content .meta').filter({hasText:id}).waitFor();await collect('#run-content a, #run-content img')}
 const phase=async(name,fn)=>{try{await fn()}catch(e){s.faults.push([name,String(e).slice(0,600),p.url()]);console.log(width,name,String(e).slice(0,360));await record(name+'-stop').catch(()=>{});write()}}
 await phase('arena',async()=>{
 await p.goto(base);await record('arena')
 await L('#skill-search').fill('productive ui');await L('#skill-focus').selectOption('existing');await L('#skill-coverage').selectOption('observed');await record('filter',L('#skill-count'),{count:await L('#skill-count').innerText()})
 await tap(L('#runs-tab'));await record('results',link('Extend the complete Markdown Editor'));await collect('#results>p:first-child a, #results a[href*="mature-extension-study"]')
 await tap(link('Extend the complete Markdown Editor'));await L('main.study').waitFor();await record('study');await collect('main a,link[rel=stylesheet]');await record('preference',L('.table-scroll'));await record('trials',L('#editor-versions'))
 await tap(link('Original brief'));await record('task');await collect('main a,link[rel=stylesheet]');await record('task-end',link('Run this task'))
 await tap(link('Run this task'));await L('#conditions').waitFor();await record('practice',L('#prepare-command'),{cmd:await L('#prepare-command').innerText(),judge:await L('#evaluate-command').innerText()})
 await tap(L('#copy-prepare'));await record('copy',L('#copy-status'),{copied:await L('#copy-status').innerText()})
 await p.goBack();await L('main.task-brief').waitFor();await p.goBack();await L('main.study').waitFor();await p.goBack();await L('#results').waitFor();await tap(L('#skills-tab'));await record('filter-return',L('#skill-count'),{count:await L('#skill-count').innerText()})
 })
 await phase('runs',async()=>{
 await p.goto(base+'mature-extension-study.html');await tap(L('a[href$="run=mature-u05"]'));await L('#run-content').waitFor();await record('run',L('#run-select'));await record('repair',link('Open corrected preview'))
 for(const id of width===1440?[...Array.from({length:12},(_,i)=>'mature-u'+String(i+1).padStart(2,'0')),'transfer4-r12']:['mature-u07','mature-u05','transfer4-r12'])await pick(id)
 await record('map-repair',link('Open corrected preview'));await pick('mature-u01');await record('original-links',link('Original source'))
 await tap(L('.run-setup summary'));await record('source-links',L('.run-setup'))
 await tap(link('Raw observations'));await p.waitForLoadState('domcontentloaded');await record('raw');s.rawId=JSON.parse(await L('body').innerText()).id;await p.goBack();await L('#run-content').waitFor();await record('run-after-back',L('#run-select'))
 await tap(link('Short phone after action'));await L('img').waitFor();await record('open-image',null,{dimensions:await L('img').evaluate(x=>[x.naturalWidth,x.naturalHeight])});await p.goBack();await L('#run-content').waitFor()
 if(width===1440){const [dl]=await Promise.all([p.waitForEvent('download'),tap(L('#download'))]);const rows=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));const mat=rows.filter(r=>r.task==='editor-versions');s.arenaDownload={filename:dl.suggestedFilename(),total:rows.length,mature:mat.map(t=>t.id)};fs.writeFileSync(dir+'/arena-data-mature.json',JSON.stringify(mat,null,2))}
 })
 await phase('blind',async()=>{
 await p.goto(base);await tap(L('#blind-tab'));await L('#blind-task').selectOption('editor-versions')
 for(const v of ['desktop','mobile','short'])for(const state of ['entry','active']){
 await L('#blind-viewport').selectOption(v);await L('#blind-state').selectOption(state);await p.waitForFunction(()=>{let n=[...document.querySelectorAll('#pair img')];return n.length===2&&n.every(x=>x.complete&&x.naturalWidth>0)})
 const photos=await p.locator('#pair img').evaluateAll(photos=>photos.map(x=>[x.getAttribute('src'),x.naturalWidth,x.naturalHeight]))
 await record('blind-'+v+'-'+state,L('#pair'),{photos,state,v});await collect('#pair img')
 }
 await tap(L('#shuffle'));await record('next-pair',L('#pair'))
 })
 console.log(width,'steps',s.observations.length,'faults',s.faults.length,'errors',s.errors.length,'URL count',links.size)
 await p.close();write()
}
await b.close()
