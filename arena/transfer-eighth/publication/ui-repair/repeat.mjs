import {run,save,tick,link,shot,view,product} from '../independent-ui/common.mjs'
import {eyes} from '../independent-ui/hands.mjs'
const [wave,...modes]=process.argv.slice(2)
const tasks=['cue-desk','tool-loans','sql-workspaces'],names=['Rehearsal cues','Tool lending','Sqlime workspaces']
const study='transfer-eighth-study.html'
const trial=['i25','i26','i30']
const visibleState=async p=>p.evaluate(()=>{
 const get=s=>document.querySelector(s),val=s=>get(s)?.value,txt=s=>get(s)?.innerText.trim(),attr=(s,k)=>get(s)?.getAttribute(k)
 const el=document.activeElement,rect=el.getBoundingClientRect()
 const result={heading:txt('h1'),tab:get('.tabs [aria-pressed=true]')?.id,focus:el.id||el.tagName,focusInView:rect.top>=0&&rect.bottom<=innerHeight&&rect.left>=0&&rect.right<=innerWidth,
 pageWidth:document.documentElement.scrollWidth,scrolls:[...document.querySelectorAll('select,pre,.table-scroll,.batch-table,.results-toolbar,.tabs,.blind-toolbar,.command-line,.task-brief,.study,.facts,.summary,.links, #run-content table')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className||e.tagName,e.clientWidth,e.scrollWidth,getComputedStyle(e).overflowX]).slice(0,16)}
 if(get('#run-select')){
 Object.assign(result,{task:val('#prepare-task'),arm:val('#prepare-arm'),prompt:attr('#prepare-prompt','href'),selector:get('#run-select').selectedOptions[0]?.text,condition:txt('#run-content h2'),preview:attr('#run-content h2 a','href'),trial:txt('#run-content .meta'),ops:txt('#prepare-command'),judge:txt('#evaluate-command'),blindTask:val('#blind-task'),blindState:val('#blind-state'),blindSize:val('#blind-viewport')})
 if(result.tab==='blind-tab')Object.assign(result,{images:[...document.querySelectorAll('#pair img')].map(i=>[i.getAttribute('src'),i.naturalWidth,i.naturalHeight]),pairState:txt('#blind-status')})
 if(result.tab==='runs-tab')Object.assign(result,{facts:txt('#run-content .facts'),anchors:[...document.querySelectorAll('#run-content .links a')].map(a=>[a.innerText,a.getAttribute('href')])})
 }
 if(get('.task-brief'))Object.assign(result,{taskChars:txt('pre').length,briefFont:getComputedStyle(get('pre')).fontSize,run:attr('.links a:last-child','href')})
 if(get('.study'))Object.assign(result,{tableRows:[...document.querySelectorAll('.study section[id]')].map(s=>({id:s.id,rows:[...s.querySelectorAll('tbody th')].map(e=>e.innerText),links:s.querySelectorAll('tbody a').length})),headers:[...document.querySelectorAll('.study h2')].map(e=>e.innerText)})
 return result
})
function session(r,base){
 const snap=async(label,screen=false)=>{await tick(125);return r.observe(label,await visibleState(r.p),screen,0)}
 const pick=async(s,key,want)=>{
 await r.act(s,'choose');await r.press(key)
 if(r.touch)await r.press('Enter')
 await tick(220)
 const val=await r.p.locator(s).inputValue()
 r.record('native choice',{s,key,want,actual:val})
 if(want)r.check(val===want,'native choice '+want)
 }
 const share=async(label)=>{
 const url=r.p.url()
 r.record('navigate copied URL in fresh context',{url:link(r.p)})
 await r.enter(url.slice(base.length),true)
 return snap(label)
 }
 const reload=async(label,img=false)=>{
 r.record('reload',{url:link(r.p)});await r.p.reload();return snap(label,img)
 }
 const back=async(label,img=false)=>{
 r.record('browser Back',{url:link(r.p)});await r.p.goBack();return snap(label,img)
 }
 return {snap,pick,share,reload,back}
}
async function journey(r,base,w){
 const {snap,pick,share,reload,back}=session(r,base),{act,enter,check}=r
 await enter('')
 await snap('arena')
 await act('#runs-tab');await snap('results-list',false)
 await act('#results>p>a[href="'+study+'"]');let s=await snap('study',false)
 check(s.tableRows.length===3&&s.tableRows.every(t=>t.rows.length===4&&t.links===12),'study lists four conditions and twelve trials per task')
 for(const [i,t] of tasks.entries()){
 const label='task-'+t,brief='task-eighth-'+t+'.html',task='eighth-'+t
 if(i)await enter(study)
 await act('#'+t+' a[href="'+brief+'"]')
 const start=await snap(label,w===320||i===1&&w===390)
 check(link(r.p).endsWith(brief)&&start.taskChars>600,'original task for '+t)
 await act('.task-brief a[href*="view=conditions"]')
 const run=await snap('from-'+label,i===0)
 check(run.task===task&&run.prompt===brief,'Run preselected '+task)
 await pick('#prepare-arm','ArrowDown','productive-ui')
 const selected=await snap('chosen-'+t)
 await act('#runs-tab','activate',true)
 const result=await snap('result-'+t,i===0)
 check(result.task===task&&result.selector===selected.selector&&result.preview?.startsWith('candidates/eighth-'),'chosen result '+t)
 await act('#run-content h2 a')
 const opened=await snap('product-'+t)
 check(opened.url.endsWith(result.preview),'live preview')
 const ret=await back('back-from-product-'+t,i===2&&w===320)
 check(ret.selector===result.selector&&ret.arm===result.arm&&ret.task===task,'browser Back retains selection')
 await act('#conditions-tab','activate',true)
 const run2=await snap('run-again-'+t)
 await act('#runs-tab','activate',true)
 const result2=await snap('back-from-run-'+t)
 check(run2.selector===result.selector&&result2.selector===result.selector&&result2.task===task,'selection after Run')
 const shared=await share('share-'+t),refreshed=await reload('reloaded-'+t)
 check(shared.selector===result.selector&&refreshed.selector===result.selector&&refreshed.task===task,'copied and reloaded '+t)
 }
}
async function deep(r,base,w){
 const {snap,pick,share,reload,back}=session(r,base),{act,enter,check}=r
 for(const [i,t] of tasks.entries()){
 const id=trial[i],task='eighth-'+t
 await enter(study)
 await act('#'+t+' a[href*="run=eighth-'+id+'"]','focus')
 if(!r.touch){await snap('study-row-'+t,false);await r.press('Enter');await r.p.waitForURL(base+'?view=results&run=eighth-'+id)}
 await tick(240)
 const result=await snap('trial-'+t,i===0&&w===320)
 check(result.selector.startsWith('eighth-'+id)&&result.task===task&&result.preview===product(id),'Trial 3 '+id)
 await act('#run-content .links a[href^="candidates/"]')
 const opened=await snap('isolated-'+t)
 check(opened.url.endsWith(product(id)),'isolated preview '+id)
 const ret=await back('back-'+t,i===0)
 check(ret.selector===result.selector,'original trial after preview')
 await act('#conditions-tab','activate',true)
 const setup=await snap('run-'+t)
 const url=await reload('run-reload-'+t)
 await act('#runs-tab','activate',true)
 const ret2=await snap('return-'+t)
 check([setup,url,ret2].every(x=>x.selector===result.selector&&x.task===task),'Run preserves repetition and task')
 const copy=await share('copied-'+t)
 check(copy.selector===result.selector,'fresh context '+id)
 }
}

async function central(r,base,w){
 const {snap,pick,share,reload,back}=session(r,base),{act,enter,check}=r
 for(const [i,t] of tasks.entries()){
 const task='eighth-'+t
 const id=['i01','i02','i03'][i]
 await enter('?view=results')
 const rows=await r.p.locator('[data-cohort*="eighth-"]').evaluateAll(els=>els.map(e=>({title:e.querySelector('h2').innerText,rows:[...e.querySelectorAll('tbody th')].map(t=>t.innerText),trials:[...e.querySelectorAll('a[data-run]')].map(a=>a.dataset.run),position:e.getBoundingClientRect().top})))
 r.record('central task listing',{t,rows})
 check(rows.some(x=>x.title===names[i]&&x.rows.length===4&&x.trials.length===12),'four conditions listed for '+t)
 const selector='#task-results a[data-run="eighth-'+id+'"]'
 if(!r.touch){
 await act(selector,'focus');await snap('cue-table-'+t,i===0)
 await r.press('Enter')
 }else await act(selector)
 const selected=await snap('selected-'+t)
 check(selected.task===task&&selected.selector.startsWith('eighth-'+id),'central trial selected '+t)
 await act('#run-content .run-setup:last-child summary')
 const setup=await r.p.locator('.run-setup').innerText()
 r.record('provenance',{t,setup})
 await snap('provenance-'+t,w===320&&i===2)
 await act('#run-content .links a[href^="task-eighth-"]','activate',true)
 check((await snap('prompt-'+t)).url.endsWith('task-'+task+'.html'),'task from result card')
 const ret=await back('return-to-card-'+t)
 check(ret.selector===selected.selector,'trials retained on prompt return')
 await act('#conditions-tab','activate',true)
 await snap('conditions-'+t)
 if(i===0)await pick('#prepare-task','ArrowDown','eighth-tool-loans')
 else if(i===1)await pick('#prepare-task','ArrowDown','eighth-sql-workspaces')
 else await pick('#prepare-task','ArrowUp','eighth-tool-loans')
 const changed=await snap('switched-'+t)
 await act('#runs-tab','activate',true)
 const rr=await snap('switched-result-'+t)
 check(changed.task!==task&&changed.selector===rr.selector&&changed.arm===rr.arm&&rr.task===changed.task,'new task reflected in results')
 }
}
async function blind(r,base,w){
 const {snap,pick,share,reload}=session(r,base),{act,enter,check}=r
 for(const [i,t] of tasks.entries()){
 const task='eighth-'+t
 await enter(study)
 await act('#'+t+' a[href*="run=eighth-'+trial[i]+'"]')
 await act('#blind-tab','activate',true)
 let first=await snap('blind-start-'+t)
 check(first.blindTask===task,'blind task retained')
 await pick('#blind-state','End','active')
 await pick('#blind-viewport','End','short')
 const chosen=await snap('blind-chosen-'+t,i===0)
 check(chosen.images?.length===2&&chosen.images.every(([s,x,y])=>s.includes('transfer-eighth')&&x===320&&y===480),'short pair rendered')
 await act('#conditions-tab','activate',true)
 await snap('via-run-'+t)
 await act('#blind-tab','activate',true)
 const returned=await snap('blind-return-'+t)
 const refreshed=await reload('blind-reload-'+t,i===0&&w===320)
 const copied=await share('blind-share-'+t)
 r.record('blind comparison',{t,chosen:[chosen.blindState,chosen.blindSize],viaRun:[returned.blindState,returned.blindSize],reload:[refreshed.blindState,refreshed.blindSize],shared:[copied.blindState,copied.blindSize],allTasksRetained:[returned,refreshed,copied].every(x=>x.blindTask===task)})
 }
}
async function focus(r,base,w){
 const {snap,back}=session(r,base),{act,enter,press}=r
 await enter('?view=results&run=eighth-i25')
 await act('#run-content .links a[href^="candidates/"]')
 await back('on-return')
 await tick(1400)
 const d=await snap('settled')
 r.record('settled check',{focus:d.focus,inView:d.focusInView,y:d.active[5]})
 if(w===1440){
 await press('Tab')
 await snap('next-tab',true)
 }
}

async function discover(r,base,w){
 const {snap,pick,share,reload}=session(r,base),{act,enter,check,input,record}=r
 await enter('')
 for(const q of ['Cue Desk','Rehearsal cues','Tool Loans','Tool lending','SQL Workspaces','Sqlime']){
 await input('#skill-search',q)
 const found=await r.p.evaluate(()=>({count:document.getElementById('skill-count').innerText,matches:[...document.querySelectorAll('[data-skill]:not([hidden])')].map(tr=>[tr.dataset.skill,[...tr.querySelectorAll('a[data-run^=eighth]')].map(a=>a.innerText)])}))
 record('find skill',{q,url:link(r.p),...found})
 if(await r.p.locator('#clear-skills').isVisible())await act('#clear-skills')
 else if(q!=='Sqlime')await enter('')
 }
 await enter('?view=results&run=eighth-i02')
 const before=await snap('loan-release',w===320)
 await act('#conditions-tab','activate',true)
 const opts=await r.p.locator('#prepare-arm option').allTextContents()
 record('Run skill options',{opts})
 await pick('#prepare-task','ArrowDown','eighth-sql-workspaces')
 await snap('sql-same-skill',w===320)
 await act('#runs-tab','activate',true)
 const after=await snap('sql-after-change',w===320)
 record('version when switching task',{before:before.condition,after:after.condition})
 await pick('#run-select','ArrowDown')
 const step=await snap('next-selector')
 const copied=await share('shared-selector')
 const fresh=await reload('reloaded-selector')
 check([copied,fresh].every(v=>v.selector===step.selector&&v.task===step.task&&v.arm===step.arm),'dropdown change retained on copied URL and reload')
 if(!r.touch)return
 await enter(study)
 const client=await r.p.context().newCDPSession(r.p)
 const swipe=async(n)=>{
 let start=Math.round(w===390?500:398),x=Math.round(w*0.77)
 const move=async(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 await move('touchStart',start)
 for(let k=1;k<=12;k++){await move('touchMove',Math.round(start-k*n/12));await tick(18)}
 await tick(70);await move('touchEnd',0);await tick(220)
 record('finger swipe',{x,from:start,to:start-n,offset:await r.p.evaluate(()=>scrollY)})
 }
 const row=r.p.locator('#cue-desk table')
 for(let i=0;i<10;i++){
 const box=await row.boundingBox()
 if(box.y<140)break
 await swipe(Math.min(w===390?370:285,Math.round(box.y-55)))
 }
 await snap('first-table',true)
 const t=r.p.locator('#cue-desk tbody a').first()
 const rect=await t.boundingBox();record('first trial bounds',{rect})
 await act('#cue-desk tbody a[href*="run=eighth-i01"]')
 await snap('direct-trial')
 await act('#run-content .links a[href^="task-eighth-"]')
 await act('.task-brief>a[href^="transfer-eighth-study"]')
 await snap('study-from-brief')
 await act('.study>a[href*="view=results"]')
 await snap('arena-from-study')
}

const scenarios={journey,deep,central,blind,focus,discover}
await run(async(b,base)=>{
 for(const mode of modes)await Promise.all([1440,390,320].map(async w=>{
 const name=mode+'-'+w+'-'+wave
 const r=eyes(b,base,name,w)
 try{await scenarios[mode](r,base,w);r.record('finished');console.log('finished',name)}
 catch(e){await r.fail(e)}finally{await r.close()}
 }))
})
