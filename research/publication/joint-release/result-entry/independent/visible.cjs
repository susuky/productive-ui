const {test,file,save}=require('./local.cjs')
const prefix=process.argv[2]||'visible', dims=[[1440,900],[390,640],[320,480]], runlist=['fifth-f01','transfer2-r03','queue-v08-productive-ui-2','audio-regions-candidate-2-common-adapter-replay','Unavailable','static']
test('docs',async ({start,url,browser})=>{
 const results={utc:new Date(),chrome:browser.version(),data:[]}
 for (let [w,h] of dims) for(let run of runlist) {
 const id=prefix+'-'+w+'-'+run, js=run!=='static', targetJS=run!=='Unavailable'
 const {p,shot,body,errors,act,press,env}=await start(w,h,'arena/?view=results',js)
 const item={w,h,run,js,errors,checks:{},images:[]}
 const check=(msg,ok)=>{item.checks[msg]=!!ok}
 const link=name=>p.getByRole('link',{name,exact:true}), title=p.getByRole('heading').getByRole('link',{name:/Open preview:/})
 const snap=async label=>{await shot(id+'-'+label);item.images.push(id+'-'+label+'.png')}
 const pos=async a=>a.evaluate(e=>{let b=e.getBoundingClientRect(),t=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);const lines=[...e.getClientRects()].map(r=>{let u=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.width,r.height,!!u&&(u===e||e.contains(u))]});return {lines,x:b.x,y:b.y,w:b.width,h:b.height,window:[innerWidth,innerHeight],hit:!!t&&(t===e||e.contains(t)),focused:document.activeElement===e,underlined:getComputedStyle(e).textDecorationLine,active:document.activeElement.getAttribute('aria-label')||document.activeElement.tagName,scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth}})
 async function visit(a,onTarget,origin) {
   const href=await a.evaluate(e=>e.href), target=await a.getAttribute('target')
   const promise=target==='_blank'?env.waitForEvent('page',{timeout:5000}):Promise.resolve(p)
   if(w===1440)await press('Enter');else await act(a)
   const q=await promise
   await q.waitForLoadState('domcontentloaded')
   await q.waitForTimeout(300)
   item[origin]={target,expected:href,url:q.url(),title:await q.title(),text:(await q.locator('body').innerText()).slice(0,170)}
   check(origin+' destination',q.url()===href)
   await onTarget(q)
   if(q!==p)await q.close()
   else await p.goBack()
   await p.waitForTimeout(200)
 }
 try {
   const score=run==='Unavailable'? link('Unavailable').first() :p.locator('a[href="runs/'+run+'.json"]:visible').first()
   if(js) {
    if(!targetJS){
     item.unavailable=await link('Unavailable').evaluateAll(as=>as.map(a=>[a.textContent,a.getAttribute('href')]))
     check('unrendered entries link to evidence',item.unavailable.length===3&&item.unavailable.every(z=>z[1]==='v08/results.json'))
     await score.scrollIntoViewIfNeeded();await snap('unavailable')
     if(w===1440)await score.focus()
     if(w===1440)await press('Enter');else await act(score)
     await p.waitForTimeout(250)
     item.unavailableRun=p.url()
     check('no product heading or preview',await title.count()===0&&await link('Open isolated preview').count()===0)
     check('unavailable states reason',(await body()).includes('No rendered candidate'))
     await snap('attempt')
     const raw=link('Raw observations')
     item.bottom=(await p.locator('body').ariaSnapshot()).slice(-1250)
     if(await raw.count()){
       if(w===1440)await raw.focus()
       await visit(raw,async q=>{let data=JSON.parse(await q.locator('body').innerText());item.batchKeys=Object.keys(data).slice(0,15);check('attempts JSON opens',!!data)},'attempts')
     }
    } else {
     if(w===1440) {await score.focus();await press('Enter')} else await act(score)
     await p.waitForTimeout(300)
     check('selected expected run',new URL(p.url()).searchParams.get('run')===run)
     item.runFocus=await pos(p.getByRole('combobox',{name:'Run'}))
     if(w===1440)await press('Tab')
    }
   } else {
    await title.scrollIntoViewIfNeeded()
    if(w===1440){await title.focus();await press('Shift+Tab');await press('Tab')}
   }
   if(targetJS){
    item.original=p.url()
    item.anchor=await pos(title);item.label=await title.innerText()
    const href=await title.getAttribute('href')
    check('heading destination matches existing preview',href===await link('Open isolated preview').getAttribute('href'))
    check('visible actionable title',item.anchor.lines.every(r=>r[2])&&item.anchor.overflow===0)
    if(w===1440)check('title has keyboard focus',item.anchor.focused)
    await snap('card')
    if(w===1440&&!item.anchor.focused)await title.focus()
    await visit(title,async q=>{
     const name=id+'-preview.png'
     await q.screenshot({path:file(name)});item.images.push(name)
     item.preview.sample=await q.locator('button,textarea,input,select,[role="button"]').count()
     check('preview renders',!item.preview.text.includes('404')&&(item.preview.text.length>0||item.preview.sample>0))
    },'preview')
    item.back=await pos(title)
    check('return to same result and position',p.url()===item.original&&item.back.lines.every(r=>r[2])&&Math.abs(item.back.scroll-item.anchor.scroll)<12)
    await snap('back')
    const raw=link('Raw observations')
    if(w===1440&&js) {
     let tabs=0
     while(!(await raw.evaluate(e=>document.activeElement===e))&&tabs<24){await press('Tab');tabs++}
     item.tabsToRaw=tabs
     check('evidence reachable by tab',tabs<24)
     if(tabs===24)await raw.focus()
    }
    if(w===1440&&!js)await raw.focus()
    await visit(raw,async q=>{
     const data=JSON.parse(await q.locator('body').innerText())
     item.evidence={id:data.id,source:data.source,candidate:data.candidate,entry:data.entry}
     check('raw observations identify selected trial',(js?data.id===run:data.id==='queue-v08-no-skill-1'))
     check('raw source and preview agree',data.source===href||('candidates/'+run.replace('-common-adapter-replay','')+'/'+data.entry===href&&data.candidate.includes(run.replace('-common-adapter-replay','')))||[data.candidate?.replace('docs/arena/',''),data.entry].join('/')===href)
    },'raw')
   }
 }catch(e){item.failure=String(e.stack);await snap('exception').catch(()=>{})}
 await env.close()
 results.data.push(item)
 console.log(w,run,Object.keys(item.checks).filter(k=>!item.checks[k]),item.failure?.slice(0,180),item.preview?.target,item.preview?.url,item.errors)
 save(id+'.json',item)
 }
 save(prefix+'.json',results)
})
