const {run,tools,save,names,conditions}=require('./actions.cjs')
run(async({open,front,root,viewports})=>{
 let file=process.argv[2]||'trial',actions=[],items=[],errors=[]
 for(let size of viewports){
  let p=await open(size)
  let {goStudy,w,touch,role,button,box,link,settle,report,activate,choose,screen,focus,viewport,atRun}=tools(p,actions)
  for(let [start,cond,repetition,order] of [['i13',1,2,[0,1,2]],['i33',2,3,[2,1,0]]]){
   try{
    await goStudy(root+front)
    let anchors=await p.locator('tr').filter({has:p.getByRole('link',{name:'Trial 1',exact:true})}).evaluateAll(rows=>rows.map(r=>[...r.querySelectorAll('a')].map(a=>a.getAttribute('href').split('eighth-')[1])))
    await activate(p.locator('a[href$="eighth-'+start+'"]').first(),start)
    await box('Run').waitFor()
    for(let [idx,n] of order.entries()){
      await activate(button('Run'),'Run')
      if(idx>0)await choose('Task',names[n])
      let selected=await atRun(),url=p.url()
      await activate(button('Results'),'Results')
      let trialLabel=await p.getByText(/^Repetition [1-3]$/).first().innerText(),run=await box('Run').locator('option:checked').innerText(),heading=await p.getByRole('heading',{name:/Open preview:/}).innerText()
      let expected=anchors[n*4+cond][repetition-1]
      let good=url.includes('eighth-'+expected)&&run.startsWith('eighth-'+expected+' ')&&trialLabel==='Repetition '+repetition&&heading===conditions[cond]&&selected.task===names[n]&&selected.skill===conditions[cond]
      items.push({w,start,n,repetition,selected,url,trialLabel,run,heading,expected,good})
    }
    await activate(button('Run'),'Run')
    await choose('Skill',conditions[3-cond])
    let changed=p.url(),newCondition=await atRun(),expected=anchors[order[2]*4+3-cond][repetition-1]
    for(let mode of ['reload','share']){
     let q=mode==='reload'?p:await open(size)
     if(q===p)await q.reload();else await q.goto(changed)
     let helper=tools(q,actions)
     let after=await helper.atRun()
     await helper.activate(helper.button('Results'),'Results')
     let trialLabel=await q.getByText(/^Repetition [1-3]$/).first().innerText(),run=await helper.box('Run').locator('option:checked').innerText()
     let good=changed.includes('eighth-'+expected)&&run.startsWith('eighth-'+expected+' ')&&trialLabel==='Repetition '+repetition&&after.skill===conditions[3-cond]&&newCondition.skill===after.skill
     items.push({w,start,mode,repetition,changed,newCondition,expected,run,trialLabel,good})
     if(q!==p)await q.context().close()
    }
   }catch(e){errors.push({w,start,error:e.message.slice(0,450)})}
   finally{save(file,{actions,items,errors})}
  }
  await p.context().close()
 }
 console.log('items',items.length,'failed',items.filter(a=>!a.good).length,items.filter(a=>!a.good).slice(0,1),'errors',errors.slice(0,1))
})

