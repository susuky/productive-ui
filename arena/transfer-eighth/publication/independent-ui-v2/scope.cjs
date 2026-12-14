const {run,tools,save,fs,path}=require('./actions.cjs')
run(async({open,front,root,viewports,docs})=>{
 const rows=[],actions=[],measurements=[],errors=[]
 for(let i=1;i<=36;i++){
  let id='i'+String(i).padStart(2,'0'),entry=JSON.parse(fs.readFileSync(path.join(docs,'arena/runs/eighth-'+id+'.json')))
  let empty=entry.checks.filter(c=>JSON.stringify(c.reviewHistory)==='{}').map(c=>c.key)
  let groups=entry.observations.reviewHistory.map(r=>r.field)
  let filled=entry.checks.filter(c=>Object.keys(c.reviewHistory||{}).length).map(c=>c.key)
  rows.push({id,task:entry.task,condition:entry.condition,trial:entry.repetition,empty,groups,filled,onlyEmpty:groups.length===0&&empty.length===entry.checks.length,sourceCount:new Set(entry.checks.map(c=>c.source)).size,requested:entry.model,settings:entry.modelSettings,receipt:entry.runtimeModelReceipt})
 }
 const stats={runs:rows.length,affected:rows.filter(r=>r.empty.length>0).length,empty:rows.reduce((n,r)=>n+r.empty.length,0),filled:rows.reduce((n,r)=>n+r.filled.length,0),emptyOnly:rows.filter(r=>r.onlyEmpty).map(r=>r.id),withRealCheck:rows.filter(r=>r.filled.length).map(r=>[r.id,r.filled])}
 console.log(JSON.stringify(stats))
 for(let size of viewports){
   let p=await open(size),{goStudy,w,activate,box,screen}=tools(p,actions)
   for(let id of ['i08','i11']){
    try{
     await goStudy(root+front)
     await activate(p.locator('a[href$="eighth-'+id+'"]').first(),id)
     await box('Run').waitFor()
     const trigger=p.locator('summary').filter({hasText:/^Review history$/})
     await activate(trigger,'Review history')
     const d=trigger.locator('xpath=..')
     const info=await d.evaluate(el=>({height:Math.round(el.getBoundingClientRect().height),labels:[...el.querySelectorAll('dt')].map(e=>e.innerText),empty:[...el.querySelectorAll('pre')].filter(x=>x.innerText.trim()==='{}').length,uniqueSources:[...new Set([...el.querySelectorAll('a')].map(a=>a.href))]}))
     measurements.push({w,id,...info,shot:await screen(id+'-history-scope')})
    }catch(e){errors.push({w,id,error:e.message.slice(0,300)})}
   }
   await p.context().close()
 }
 console.log(measurements.map(a=>[a.w,a.id,a.height,a.empty,a.uniqueSources.length]),errors)
 save('scope',{readAfterInitial:true,version:'cb4ce6382f',stats,rows,actions,measurements,errors})
})

