require('./browse.cjs')(async({b,p,fs,base,out,save})=>{
 const tasks=['kitchen-batch','room-ledger','json-notes']
 const reports=Object.fromEntries(JSON.parse(fs.readFileSync(p.join(out,'arena-results-download.json'))).filter(x=>x.id.startsWith('transfer3-')).map(x=>[x.id,x]))
 const record={direct:[],candidates:[],errors:[],view:[],endState:{},sizes:[]}
 const check=(result,...label)=>{if(!result){record.errors.push(label);console.log(...label)}}
 const flush=()=>save('deep.json',record)
 for(const width of [320,390,1440]){
  const mobile=width<500
  const ctx=await b.newContext({viewport:{width,height:width===320?480:mobile?844:900},isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
  const tab=await ctx.newPage();tab.setDefaultTimeout(5500)
  const nav=async el=>{await Promise.all([tab.waitForURL(await el.evaluate(e=>e.href),{waitUntil:'load'}),mobile?el.tap():el.click()])}
  const L=s=>tab.locator(s)
  try{
   await tab.goto(base+'transfer-third-study.html')
   const pref=L('.table-scroll').first()
   await pref.evaluate(e=>e.parentElement.scrollIntoView())
   await tab.screenshot({path:p.join(out,'preference-'+width+'.png')})
   record.sizes.push([width,await pref.evaluate(e=>({box:[e.clientWidth,e.scrollWidth],texts:[...e.querySelectorAll('th,td')].map(c=>{const r=new Range();r.selectNodeContents(c);return [c.textContent,Math.round(r.getBoundingClientRect().right-e.getBoundingClientRect().right)]})}))])
   await nav(L('main>a').first())
   for(const t of tasks){
    let match=L('#results a[href="?view=blind&task='+t+'"]')
    await match.evaluate(e=>e.closest('section').scrollIntoView())
    await tab.screenshot({path:p.join(out,'result-'+width+'-'+t+'.png')})
    await nav(match)
    check(await L('#blind-task').inputValue()===t&&await L('#blind').isVisible(),'blind direct link',t,width)
    await L('#blind-viewport').selectOption('short')
    await L('#blind-state').selectOption('active')
    const count=mobile?1:18
    for(let i=0;i<count;i++){
     await tab.waitForFunction(()=>document.querySelectorAll('#pair img').length===2&&[...document.querySelectorAll('#pair img')].every(img=>img.complete&&img.naturalWidth>0)&&!document.querySelector('#vote-controls fieldset').disabled)
     const src=await L('#pair img').evaluateAll(images=>images.map(img=>img.getAttribute('src')))
     const pair=src.map(url=>'transfer3-'+url.match(/(r\d\d)-/)[1])
     const a=reports[pair[0]],z=reports[pair[1]]
     check(a.task===t&&z.task===t&&a.repetition===z.repetition&&a.condition!==z.condition,'mismatch',t,pair)
     record.direct.push({width,t,pair,rep:a.repetition,conditions:[a.condition,z.condition]})
     if(!mobile){
      await L('[data-vote="task"][data-choice="tie"]').click()
      await L('[data-vote="craft"][data-choice="tie"]').click()
      await L('#reveal').click()
      await L('#shuffle').click()
     }
    }
    if(!mobile){
     record.endState[t]=await L('#blind-status').innerText()
     check(record.endState[t].includes('all matching pairs'),'all pairs',t)
    }
    await L('#runs-tab').click()
    await nav(L('#results a[href="?view=conditions&arm=no-skill&task='+t+'"]'))
    check(await L('#prepare-task').inputValue()===t&&await L('#prepare-arm').inputValue()==='no-skill','reproduce link',t,width)
    await L('#runs-tab').click()
    flush()
   }
   if(!mobile){
    await L('#blind-tab').click()
    const [dl]=await Promise.all([tab.waitForEvent('download'),L('#export-votes').click()])
    const file=p.join(out,'all-pairs-ballot.json')
    await dl.saveAs(file)
    const votes=JSON.parse(fs.readFileSync(file))
    check(votes.length===54&&new Set(votes.map(x=>[x.a,x.b].sort().join('/'))).size===54,'ballot',votes.length)
   }
   await L('#runs-tab').click()
   const visit=mobile?['transfer3-r20','transfer3-r30']:Object.keys(reports)
   for(const uid of visit){
    const r=reports[uid]
    await L('#results [data-run="'+uid+'"]').click()
    const link=L('#run-content a').filter({hasText:'Open candidate'})
    const raw=await link.evaluate(e=>e.href)
    const app=await tab.context().newPage()
    let errors=[]
    app.on('pageerror',e=>errors.push(e.message))
    app.on('response',res=>{if(res.status()>=400)errors.push([res.status(),res.url()])})
    try{
     const res=await app.goto(raw,{waitUntil:'load',timeout:8000})
     const data=await app.evaluate(()=>({title:document.title,lang:document.documentElement.lang,text:document.body.innerText.slice(0,180),controls:document.querySelectorAll('button,input,select,a').length}))
     record.candidates.push({uid,width,raw,data,status:res.status(),errors})
     check(res.ok()&&!!data.text&&!!data.controls&&!errors.length,'candidate',uid,width,errors)
     if(['transfer3-r20','transfer3-r30','transfer3-r08','transfer3-r03','transfer3-r35'].includes(uid))await app.screenshot({path:p.join(out,'source-'+width+'-'+uid+'.png')})
    }finally{await app.close()}
   }
   console.log(width,'direct',record.direct.length,'candidates',record.candidates.length,'issues',record.errors.length)
  }catch(e){check(false,width,e.stack)}finally{flush();await tab.context().close()}
 }
 if(record.errors.length)process.exitCode=1
}).catch(e=>{console.error(e);process.exitCode=1})
