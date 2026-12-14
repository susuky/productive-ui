const {run,tools,save,names,tasks,conditions,ids,fs,path}=require('./actions.cjs')
run(async({open,root,front,browser,viewports,project})=>{
 let actions=[],items=[],errors=[],matches=[],links={},file=process.argv[2]||'evidence'
 function recordLink(url){
  if(url in links)return
  let decoded=decodeURIComponent(new URL(url).pathname)
  let target=url.startsWith(root)?'docs/'+decoded.split('/productive-ui/')[1]:decoded.replace(/^\/susuky\/productive-ui\/(?:blob|tree)\/main\//,'')
  if(target.startsWith('/'))return
  let local=path.resolve(project,target)
  links[url]={target,available:fs.existsSync(local)}
 }
 for(let [n,size] of viewports.entries()){
  let p=await open(size),stage='open'
  let {goStudy,w,touch,role,button,box,link,settle,report,activate,choose,screen,focus,viewport}=tools(p,actions)
  try{
    await goStudy(root+front)
    await activate(link('← Arena'),'Arena',true)
    await box('Run').waitFor()
    let matrix=await p.getByRole('table',{name:/Rehearsal cues task checks|Tool lending task checks|Sqlime workspaces task checks/}).evaluateAll(tables=>tables.map(t=>[t.getAttribute('aria-label'),[...t.querySelectorAll('tr')].map(r=>[r.innerText,[...r.querySelectorAll('a')].map(a=>a.getAttribute('href'))])]))
    report('matrix',{matrix})
    await activate(button('Skills'),'Skills')
    for(let query of [...tasks,...names]){
      stage=query
      let input=p.getByRole('searchbox',{name:'Find a skill'})
      if(touch)await input.tap();else await input.focus()
      await p.keyboard.press('Control+a')
      await p.keyboard.type(query,{delay:8});await settle()
      const entries=await p.getByRole('row').filter({has:p.getByRole('rowheader')}).evaluateAll(rs=>rs.map(r=>({skill:r.querySelector('th a')?.innerText,evidence:[...r.querySelectorAll('a')].filter(a=>/rehearsal cues|tool lending|sqlime workspaces/i.test(a.innerText)).map(a=>[a.innerText,a.getAttribute('href')])})))
      const status=await p.getByRole('status').innerText()
      matches.push({w,query,status,entries})
      report('search '+query,{status,viewport:await viewport(),shot:query===tasks[n]?await screen('search'):undefined})
    }
  }catch(e){errors.push({w,stage,error:e.message.slice(0,350)})}
  for(let id of ['i07','i33','i03','i10','i08','i11']){
   try{
    stage=id
    await goStudy(root+front)
    await activate(p.locator('a[href$="eighth-'+id+'"]').first(),id)
    await box('Run').waitFor()
    let title=await p.getByRole('heading',{name:/Open preview:/}).innerText()
    let fields=await p.locator('dt:visible').evaluateAll(es=>es.slice(0,4).map(e=>[e.innerText,e.nextElementSibling.innerText]))
    let repetition=await p.getByText(/^Repetition [1-3]$/).first().innerText()
    let original=await link('Original source').evaluate(e=>e.href)
    let raw=await link('Raw observations').evaluate(e=>e.href)
    let preview=await link('Open isolated preview').evaluate(e=>e.href)
    let headingLink=await p.getByRole('link',{name:/^Open preview:/}).evaluate(e=>e.href)
    let headingURL=p.url(),sourceLinks=await p.locator('a:visible').evaluateAll(ls=>ls.filter(a=>/Raw observations|Original source|Task prompt|Evaluation method|after action|320 × 480|Anonymous review/.test(a.innerText)||a.querySelector('img')).slice(0,12).map(x=>x.href))
    for(let url of [original,raw,preview,headingLink,...sourceLinks])recordLink(url)
    let a={w,id,headingURL,title,fields,repetition,original,preview,headingLink,raw,sourceLinks,viewport:await viewport(),panels:[]}
    if(id==='i33')a.shot=await screen('results')
    let panels=p.locator('details:visible').filter({has:p.locator('summary').filter({hasText:/Build notes|Review history|Preview history|Run conditions and provenance/})})
    for(let panel of await panels.all()){
     let trigger=panel.locator('summary')
     let label=await trigger.innerText()
     stage=id+' '+label
     await activate(trigger,stage)
     let content=await panel.evaluate(d=>{
       let a=[...d.querySelectorAll('a')],pre=[...d.querySelectorAll('pre')]
       let body=d.innerText
       return {open:d.open,characters:body.length,excerpt:d.querySelector('summary').innerText.startsWith('Run conditions')?body:body.slice(0,105),links:a.map(x=>[x.textContent,x.href,x.getAttribute('aria-label')]),badLinks:a.filter(x=>!x.innerText.trim()||!x.getClientRects().length||x.tabIndex<0).length,codeFonts:[...new Set(pre.map(e=>getComputedStyle(e).fontSize))],overflow:pre.filter(e=>e.scrollWidth>e.clientWidth+1).length,width:document.documentElement.scrollWidth}
     })
     content.links.forEach(([t,url])=>recordLink(url))
     let keyed=await panel.getByRole('link').count()
     content.accessibleLinks=keyed
     if(keyed&&w===1440){
        await p.keyboard.press('Tab');await settle();let cursor=await focus()
        content.tabbed=cursor.href
     }
     if((id==='i03'&&/Preview|Review/.test(label))||(id==='i07'&&/Build|Run conditions/.test(label))||(id==='i11'&&label.startsWith('Review'))){
      if(touch)await trigger.scrollIntoViewIfNeeded()
      content.shot=await screen(id+'-'+label.split(' ')[0])
     }
     a.panels.push({label,...content})
    }
    items.push(a)
   }catch(e){errors.push({w,id,stage,error:e.message.slice(0,360)})}finally{save(file,{browser:browser.version(),errors,matches,items,links,actions})}
  }
  await p.context().close()
 }
 let total=items.flatMap(a=>a.panels)
 console.log('errors',errors.slice(0,3),'search',matches.length,JSON.stringify(matches[0])?.slice(0,640),'items',items.length,'panels',total.length,'unavailable',Object.values(links).filter(r=>!r.available).slice(0,4),'links',Object.keys(links).length,'overflow',total.filter(p=>p.overflow).length,'inaccessible',total.filter(p=>p.badLinks||p.links.length!==p.accessibleLinks).length)
})

