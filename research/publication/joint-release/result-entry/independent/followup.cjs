const {test,file,save}=require('./local.cjs')
test('docs',async ({start,url,browser})=>{
 const records=[]
 for(let [w,h] of [[1440,900],[390,640],[320,480]]){
 const {p,env,press,act,shot,errors}=await start(w,h,'arena/')
 const r={w,h,at:new Date(),errors,checks:{},unavailable:[]}, check=(k,v)=>r.checks[k]=v
 const title=p.getByRole('heading').getByRole('link',{name:/Open preview:/}), results=p.getByRole('button',{name:'Results',exact:true})
 const select=async a=>{if(w===1440){await a.focus();await press('Enter')}else await act(a)}
 const on=a=>a.evaluate(e=>document.activeElement===e)
 try {
   if(w===1440){
    let count=0
    while(!await on(results)&&count++<15)await press('Tab')
    r.tabsToResults=count
    check('results by tab',await on(results));await press('Enter')
    const first=p.getByRole('table',{name:'AudioMass regions task checks'}).getByRole('link').first()
    count=0;while(!await on(first)&&count++<25)await press('Tab')
    r.tabsToFirstScore=count
    check('first score by tab',await on(first));await press('Enter');await p.waitForTimeout(300)
    r.firstUrl=p.url()
    await press('Tab')
    check('one tab heading',await on(title))
    await shot('entry-keyboard')
    await press('Enter');await p.waitForTimeout(400)
    r.firstApp={url:p.url(),title:await p.title()}
    await p.goBack();await p.waitForTimeout(350)
    check('same score after Back',p.url()===r.firstUrl)
   }else await act(results)
   for(let i=0;i<3;i++){
    const l=p.getByRole('link',{name:'Unavailable',exact:true}).nth(i)
    await select(l);await p.waitForTimeout(220)
    const entry={url:p.url(),heading:await p.getByRole('heading',{name:'Stitch skills',exact:true}).count(),title:await title.count(),preview:await p.getByRole('link',{name:'Open isolated preview'}).count(),raw:await p.getByRole('link',{name:'Raw observations'}).getAttribute('href')}
    r.unavailable.push(entry)
    check('unrendered '+(i+1),entry.url.includes('queue-v08-stitch-skills-'+(i+1))&&entry.title===0&&entry.preview===0&&entry.heading===1&&entry.raw==='v08/results.json')
   }
   await shot('unavailable-third-'+w)
   const graph=p.getByRole('table',{name:'Graphviz reading notes task checks'}).getByRole('link').first()
   await select(graph);await p.waitForTimeout(290)
   const req=await title.evaluate(e=>e.href), run=p.url()
   if(w===1440)await press('Tab')
   const [resp]=await Promise.all([p.waitForResponse(t=>t.request().isNavigationRequest()&&t.request().frame()===p.mainFrame()),w===1440?press('Enter'):act(title)])
   await p.waitForTimeout(600)
   r.graph={request:req,received:resp.url(),status:resp.status(),app:p.url(),name:await p.title()}
   check('Graphviz loaded through actual linked URL',req===resp.url()&&resp.status()===200&&r.graph.name.includes('Graphviz'))
   await p.goBack();await p.waitForTimeout(350)
   check('reselect after no product and return',p.url()===run&&await title.isVisible())
   if(w===1440){
      const sel=p.getByRole('combobox',{name:'Run'})
      await sel.focus();await press('ArrowDown');await p.waitForTimeout(420)
      const chosen=await sel.inputValue()
      r.next={chosen,url:p.url(),entry:await title.getAttribute('href'),evidence:await p.getByRole('link',{name:'Raw observations'}).getAttribute('href')}
      check('Run updates heading and evidence',r.next.url.includes(chosen)&&r.next.entry.includes(chosen)&&r.next.evidence.includes(chosen)&&chosen!=='transfer2-r03')
   }
 }catch(e){r.failure=String(e.stack);await shot('keyboard-error-'+w)}
 records.push(r);console.log(w,r.checks,r.failure?.slice(0,260))
 await env.close()
 }
 save('followup.json',records)
})
