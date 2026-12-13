const run=require('./browse.cjs')
run(async({b,out,p,fs,base,save})=>{
 const load=f=>JSON.parse(fs.readFileSync(f))
 const tasks={'kitchen-batch':'Kitchen Batch','room-ledger':'Room Ledger','json-notes':'JSON field notes'}
 const root='arena/transfer-third/'
 const members=load(root+'identity-reveal.json')
 const reports=Object.fromEntries(members.map(({id})=>['transfer3-'+id,load('docs/arena/runs/transfer3-'+id+'.json')]))
 const ids=Object.keys(reports)
 const widths=[[1440,900],[390,844],[320,480]]
 const errors=[],logs=[]
 let point,stage
 const check=(expr,...t)=>{if(!expr){console.log('ISSUE',point,stage,t);errors.push({point,stage,t})}}
 for(const [width,height] of widths){
  const mobile=width<600
  point=width
  const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true,locale:'en-US'})
  const tab=await c.newPage()
  tab.setDefaultTimeout(4200)
  const record={width,height,browser:b.version(),layout:[],search:[],run:[],runs:[],pairs:[],download:[],errors:[]}
  logs.push(record)
  const L=s=>tab.locator(s)
  const hit=async(s)=>{const ctl=typeof s==='string'?L(s):s; const target=await ctl.evaluate(e=>e.tagName==='A'&&!e.dataset.run&&!e.dataset.prepare?e.href:null)
    if(target){await Promise.all([tab.waitForURL(target,{waitUntil:'load'}),mobile?ctl.tap():ctl.click()]);await tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
    else if(mobile)await ctl.tap();else await ctl.click()}
  const shot=async name=>tab.screenshot({path:p.join(out,'ui-'+width+'-'+name+'.png')})
  const size=async(name,screen=false)=>{
   let x=await tab.evaluate(()=>({
    w:document.documentElement.scrollWidth,view:innerWidth,url:location.search,scroll:scrollY,
    spills:[...document.querySelectorAll('main,table,select,button,a,div,pre,p,summary')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.tagName,el.id,el.className,el.clientWidth,el.scrollWidth,getComputedStyle(el).overflowX]).slice(0,30)}))
   record.layout.push({name,...x});check(x.w<=width && x.view===width,'page overflow',name,x.w,x.view)
   if(screen)await shot(name)
  }
  const download=async(selector,file)=>{
   const [dl]=await Promise.all([tab.waitForEvent('download'),hit(selector)])
   await dl.saveAs(p.join(out,file))
   record.download.push([dl.suggestedFilename(),file])
   return load(p.join(out,file))
  }
  tab.on('pageerror',e=>record.errors.push(e.message))
  tab.on('response',r=>{if(r.status()>=400)record.errors.push([r.status(),r.url()])})
  const flush=()=>save('ui.json',{errors,logs})
  try{
   stage='skills'
   await tab.goto(base)
   await size('skills',true)
   const old=await L('[data-skill]:visible').evaluateAll(e=>e.map(x=>x.dataset.skill))
   record.directory=old
   check(old.length===20,'directory',old.length)
   for(const [t,name] of Object.entries(tasks)){
    await L('#skill-search').fill(name)
    await L('#skill-coverage').selectOption('observed')
    const shown=await L('[data-skill]:visible').evaluateAll(e=>e.map(x=>x.dataset.skill))
    check(shown.join(',')==='oil-ui,productive-ui','query',t,shown)
    const a=L('#skills [data-run^="transfer3-"]:visible').filter({hasText:name})
    const chosen=await a.evaluateAll(els=>els.map(e=>e.dataset.run))
    check(chosen.length===3 && chosen.every(id=>reports[id].task===t),'search links',chosen)
    record.search.push({t,shown,chosen,url:tab.url()})
    await size('search-'+t,true)
    await hit(a.first())
    check(await L('#results').isVisible() && (await L('#run-content .meta').innerText()).includes(chosen[0]),'search link')
    await hit('#skills-tab')
    await L('#skill-coverage').selectOption('all')
   }
   await L('#skill-search').fill('no product by this title')
   check(await L('#skill-empty').isVisible(),'no search results')
   await hit('#clear-skills')
   check(await L('[data-skill]:visible').count()===20,'reset')
   if(!mobile){
    const raw=await download('#download','arena-results-download.json')
    check(ids.every(id=>raw.some(x=>x.id===id)),'results download IDs')
    record.downloadedCount=raw.length
   }
   stage='results'
   await hit('#runs-tab')
   await size('results',true)
   const trials=await L('#results [data-run^="transfer3-"]').evaluateAll(a=>a.map(el=>({id:el.dataset.run,cell:el.closest('td').cellIndex,title:el.closest('section').querySelector('h2')?.innerText,name:el.closest('tr').querySelector('th').innerText,label:el.innerText})))
   record.trials=trials
   check(trials.length===36 && new Set(trials.map(o=>o.id)).size===36,'trials length')
   for(let row of trials){
    const r=reports[row.id]
    check(row.cell===r.repetition && row.name===r.armName && row.title===tasks[r.task] && row.label===r.summary.passed+'/12','row error',row)
   }
   let picker=await L('#run-select option').evaluateAll(a=>a.map(el=>[el.value,el.textContent]).filter(x=>x[1].includes('transfer3-r')))
   check(picker.length===36,'menu',picker.length)
   for(const [value,label] of picker){
    const uid=label.match(/transfer3-r\d+/)[0],r=reports[uid]
    stage='run '+uid
    await L('#run-select').selectOption(value)
    const row=await L('#run-content').evaluate(el=>({summary:el.querySelector('.summary').innerText,checks:el.querySelectorAll('tbody tr').length,risk:el.querySelector('.reach')?.innerText,links:[...el.querySelectorAll('a')].map(x=>[x.textContent,x.getAttribute('href')]),score:el.querySelector('.score').innerText,url:location.search,w:document.documentElement.scrollWidth}))
    record.runs.push({uid,...row})
    check(row.w<=width && row.summary.includes(uid) && row.summary.includes(r.armName) && row.summary.includes('Repetition '+r.repetition) && row.checks===12 && row.url.includes(uid),'rendered run')
    check(row.score.includes(r.summary.passed+' / 12') && row.score.includes(r.followUp||r.summary.failed?'Needs repair':'Passed'),'verdict',row.score)
    check(row.links.some(([l,h])=>l==='Open candidate'&&h===r.source)&&row.links.some(([l,h])=>l==='Original source'&&h.endsWith(r.candidate))&&row.links.some(([l,h])=>l==='Anonymous review'&&h===r.visualVotes[0].evidence),'details links')
    if(r.followUp)check(row.risk.includes('field-name') && row.links.some(([l,h])=>l==='Follow-up observation'&&h===r.followUp.evidence),'follow up')
   }
   for(const id of ['r08','r20','r30']){
    stage='click trial '+id
    await hit('#results a[data-run="transfer3-'+id+'"]')
    await size('trial-'+id,true)
    if(id==='r08')await L('#run-content td.status-fail').scrollIntoViewIfNeeded()
    else await L('#run-content .reach').scrollIntoViewIfNeeded()
    await shot('issue-'+id)
    await hit('#run-content .run-setup summary')
    await size('setup-'+id,id==='r20')
    check((await L('#run-content .run-setup').innerText()).includes('900 seconds'),'setup info')
    await hit('#run-content .run-setup summary')
   }
   stage='study'
   await hit('#results a[href="transfer-third-study.html"]')
   await size('study',true)
   record.study={links:await L('a').evaluateAll(e=>e.map(a=>[a.innerText,a.getAttribute('href')])),tables:await L('table').evaluateAll(ts=>ts.map(t=>[...t.rows].map(r=>[...r.cells].map(c=>c.innerText))))}
   for(const [t,name] of Object.entries(tasks)){
    stage='task '+t
    const section=L('section#'+t)
    check(await section.locator('tbody tr').count()===4 && await section.locator('tbody a').count()===12,'study table')
    await section.locator('h2').evaluate(e=>e.scrollIntoView())
    await size(t+'-study',true)
    await hit(section.locator('a[href="task-'+t+'.html"]'))
    await size(t+'-prompt',true)
    check(await L('pre[lang="zh-Hant"]').textContent()===fs.readFileSync(root+'inputs/'+t+'/TASK.md','utf8'),'full prompt')
    await hit(tab.getByText('Run this task',{exact:true}))
    check(await L('#prepare-task').inputValue()===t && await L('#conditions').isVisible(),'task conditions link')
    for(const arm of ['no-skill','productive-ui','oil-ui']){
     await L('#prepare-arm').selectOption(arm)
     const cmd=await L('#prepare-command').textContent(),judge=await L('#evaluate-command').textContent()
     check(cmd.includes('--task '+t+' --arm '+arm+' ') && judge==='cat '+root+'judging/'+t+'/REVIEW.md' && fs.existsSync(judge.slice(4)),'conditions commands',cmd,judge)
     record.run.push({t,arm,cmd,judge})
    }
    if(t==='json-notes'){await L('#prepare-task').evaluate(e=>e.scrollIntoView()); await size('conditions',true);await hit('#copy-prepare'); await tab.waitForFunction(()=>document.getElementById('copy-status').textContent);record.copy=await L('#copy-status').innerText()}
    await hit('#prepare-prompt')
    check(await L('h1').innerText()===name,'task name')
    await hit(L('a').first())
    check(await L('#results').isVisible(),'back to results')
    await hit('#results a[href="transfer-third-study.html"]')
   }
   await hit('#json-notes a[href*="transfer3-r20"]')
   check((await L('#run-content .meta').innerText()).includes('transfer3-r20'),'study trial focus')
   await size('study-to-run',true)
   await hit('#blind-tab')
   await size('blind',true)
   for(const [t,name] of Object.entries(tasks)){
    stage='blind '+t
    await L('#blind-task').selectOption(t)
    for(const [v,x,y] of [['desktop',1440,900],['mobile',390,640],['short',320,480]]){
     await L('#blind-viewport').selectOption(v)
     for(const state of ['entry','active']){
      await L('#blind-state').selectOption(state)
      await tab.waitForFunction(()=>document.querySelectorAll('#pair img').length===2&&[...document.querySelectorAll('#pair img')].every(img=>img.complete&&img.naturalWidth>0)&&!document.querySelector('#vote-controls fieldset').disabled)
      const pair=await L('#pair img').evaluateAll(es=>es.map(e=>({src:e.getAttribute('src'),w:e.naturalWidth,h:e.naturalHeight,alt:e.alt})))
      const ordered=pair.map(im=>reports['transfer3-'+im.src.match(/(r\d{2})-/)[1]])
      check(ordered.every(r=>r.task===t)&&ordered[0].repetition===ordered[1].repetition&&ordered[0].condition!==ordered[1].condition,'pair mismatch',pair)
      check(pair.every((im,i)=>im.w===x&&im.h===y&&im.src===ordered[i][state==='entry'?'screenshots':'activeScreenshots'][v]),'preview mismatch',pair)
      record.pairs.push({t,v,state,pair})
      await size('pair-'+t+'-'+v+'-'+state)
      if(state==='active'&&v==='short'){await L('#pair').evaluate(e=>e.scrollIntoView());await shot('pair-'+t)}
     }
    }
    await hit('[data-vote="task"][data-choice="a"]')
    await hit('[data-vote="craft"][data-choice="tie"]')
    await hit('#reveal')
    check((await L('#blind-status').innerText()).includes('transfer3-'),'reveal')
    await hit('#shuffle')
    check(await L('#reveal').isDisabled(),'new pair')
   }
   const votes=await download('#export-votes','ui-'+width+'-votes.json')
   check(votes.length===3 && votes.every(v=>reports[v.a].task===v.task&&reports[v.b].task===v.task),'votes')
   check(!record.errors.length,'browser errors',record.errors)
  }catch(e){record.stopped={stage,err:e.stack};check(false,'test stopped',e.message.slice(0,300));await shot('stopped')}
  finally{flush();await c.close()}
  console.log(width,record.runs.length,'runs',record.pairs.length,'view pairs',record.layout.length,'layouts',record.errors,record.copy)
 }
 console.log('issues',errors.length);if(errors.length)process.exitCode=1
}).catch(e=>{console.error(e);process.exitCode=1})
