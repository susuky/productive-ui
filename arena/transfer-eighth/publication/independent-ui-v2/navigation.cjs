const {run,tools,save,names,tasks,conditions,ids}=require('./actions.cjs')
run(async({open,root,front,browser,viewports})=>{
 let actions=[],copies={},samples=[],errors=[]
 const trace={browser:browser.version(),actions,copies,samples,errors}
 const file=process.argv[2]||'navigation'
 for(let size of viewports){
  let p=await open(size)
  let {goStudy,w,touch,role,button,box,link,settle,report,activate,choose,screen,focus,viewport,atRun}=tools(p,actions)
  let stage='study'
  try{
   await goStudy(root+front)
   let matrix=await p.locator('tr').filter({has:p.getByRole('link',{name:'Trial 1',exact:true})}).evaluateAll(rows=>rows.map(row=>({condition:row.querySelector('th').innerText.split('Trial')[0].trim(),trials:[...row.querySelectorAll('a')].map(a=>[a.innerText,a.getAttribute('href')])})))
   report(stage,{viewport:await viewport(),matrix:w===1440?matrix:matrix.length,shot:await screen('study')})
   for(let t=0;t<3;t++){
     stage=tasks[t]+' brief'
     await activate(link('Original brief').nth(t),stage,true)
     report('brief',{title:await p.locator('h1').innerText(),viewport:await viewport(),links:await p.locator('a').evaluateAll(rows=>rows.map(x=>x.getAttribute('href'))),shot:t===(touch?1:0)?await screen('brief'):undefined})
     await activate(link('Run this task'),'Run this task',true)
     report('from brief',{...await atRun(),viewport:await viewport()})
     await p.goBack();await p.goBack();await link('Original brief').first().waitFor()
   }
   stage='matrix'
   const item=(id)=>p.locator('a[href$="eighth-'+id+'"]').first()
   for(let [id,cond,trial] of [['i13',1,2],['i33',2,3]]){
    stage=id+' result → Run'
    await goStudy(root+front)
    await activate(item(id),stage,true)
    await box('Run').waitFor(); await activate(button('Run'),'Run')
    let order=cond===1?[0,1,2,1]:[2,1,0,1]
    for(let [j,n] of order.entries()){
     stage='moving to '+tasks[n]+' from '+id
     if(j)await choose('Task',names[n])
     let a=await atRun()
     let row={w,id,trial,n,...a,url:p.url(),matches:a.skill===conditions[cond]&&a.task===names[n]&&a.command.includes('--condition '+ids[cond])&&a.command.includes('-'+trial+' --cohort')}
     samples.push(row)
     report(stage,{...a,viewport:await viewport(),shot:j===1?await screen('run-'+id):undefined})
    }
    let next=cond===1?2:1
    stage='change condition '+ids[next]
    await choose('Skill',conditions[next])
    let url=p.url(),state=await atRun()
    report('changed',{state})
    await p.reload()
    let reloaded=await atRun(),q=await open(size)
    await q.goto(url)
    let shared=await tools(q,actions).atRun()
    report('reload + share',{state,reloaded,shared,equal:JSON.stringify(state)===JSON.stringify(reloaded)&&JSON.stringify(state)===JSON.stringify(shared)})
    await q.context().close()
    await activate(button('Results'),'Results')
    report('return to results',{run:await box('Run').inputValue(),read:(await p.locator('main').innerText()).slice(0,275)})
   }
   if(w===1440){
    for(let [i,id] of ['i01','i23','i33','i08'].entries()){
     stage='copy '+ids[i]
     await goStudy(root+front)
     await activate(item(id),id)
     await box('Run').waitFor(); await activate(button('Run'),'Run')
     let state=await atRun()
     await activate(button('Copy'),'Copy')
     let copied=await p.evaluate(()=>navigator.clipboard.readText())
     copies[ids[i]]={state,copied,equal:copied===state.command}
     report(stage,copies[ids[i]])
    }
    stage='legacy'
    await choose('Task','Queue repair')
    await choose('Skill','Productive UI')
    let state=await atRun();await activate(button('Copy'),'Copy')
    let copied=await p.evaluate(()=>navigator.clipboard.readText())
    copies.legacy={state,copied,equal:copied===state.command}
    report(stage,copies.legacy)
   }
  }catch(e){errors.push({stage,w,error:e.message.slice(0,1000),shot:await screen('nav-error')});console.error(w,stage,e.message.slice(0,300))}finally{save(file,trace);await p.context().close()}
 }
 console.log('switches',samples.length,'mismatch',samples.filter(x=>!x.matches).slice(0,2),'share',actions.filter(a=>a.op==='reload + share').map(x=>x.equal))
 console.log('copied',Object.fromEntries(Object.entries(copies).map(([k,v])=>[k,v.copied])))
})

