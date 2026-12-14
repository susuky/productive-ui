const {run,tools,save,fs}=require('./actions.cjs')
run(async({open,root,front,browser,viewports})=>{
 const actions=[],checks=[],errors=[],file=process.argv[2]||'blind'
 const snapshot=async p=>{
  await p.getByRole('img',{name:/^Candidate A/}).waitFor()
  await p.waitForFunction(()=>[...document.querySelectorAll('figure img')].filter(i=>i.getClientRects().length&&i.complete&&i.naturalWidth).length===2)
  const data=await p.evaluate(()=>({url:location.href,images:[...document.querySelectorAll('figure img')].filter(i=>i.getClientRects().length).map(i=>[i.currentSrc,i.naturalWidth,i.naturalHeight]),choices:[...document.querySelectorAll('select')].filter(i=>i.getClientRects().length).map(s=>s.selectedOptions[0].textContent)}))
  return {...data,unvoted:await p.getByRole('button',{name:'Reveal runs',exact:true}).isDisabled()}
 }
 for(let [n,size] of viewports.entries()){
  let p=await open(size),id=['i07','i08','i33'][n],stage='open'
  let {goStudy,w,touch,role,button,box,link,settle,report,activate,choose,screen,focus,viewport}=tools(p,actions)
  try{
   await goStudy(root+front)
   await activate(p.locator('a[href$="eighth-'+id+'"]').first(),id,true)
   await box('Run').waitFor()
   await activate(button('Blind review'),'Blind review')
   stage='choose state'
   await choose('State','In progress')
   await choose('View',['Desktop','Phone','Short phone'][n])
   await activate(button('New pair'),'New pair')
   let before=await snapshot(p)
   report('before',{before,viewport:await viewport(),shot:await screen('blind')})
   stage='Run round trip'
   await activate(button('Run'),'Run')
   await box('Skill').waitFor()
   await activate(button('Blind review'),'Blind review')
   let back=await snapshot(p)
   stage='reload'
   await p.reload()
   let reloaded=await snapshot(p)
   stage='fresh context'
   let q=await open(size)
   await q.goto(before.url)
   let shared=await snapshot(q)
   await q.context().close()
   let restored=[back,reloaded,shared].map(r=>JSON.stringify([r.images,r.choices,r.unvoted])===JSON.stringify([before.images,before.choices,before.unvoted]))
   report('unvoted pair',{back,reloaded,shared,restored})
   stage='next pair'
   await activate(button('New pair'),'New pair')
   let next=await snapshot(p)
   let changed=JSON.stringify(next.images)!==JSON.stringify(before.images)
   report('changed',{changed,next})
   stage='vote'
   await activate(p.getByRole('group',{name:/easier/}).getByRole('button',{name:'A',exact:true}),'task clarity A')
   await activate(p.getByRole('group',{name:/visual/}).getByRole('button',{name:'B',exact:true}),'visual B')
   await activate(button('Reveal runs'),'Reveal runs')
   let reveal=(await p.locator('main').innerText()).split('\n').slice(-16)
   report('revealed',{reveal,shot:await screen('vote')})
   stage='download'
   let ready=p.waitForEvent('download',{timeout:8000})
   await activate(button('Export my votes'),'Export my votes')
   let download=await ready
   const target='downloads/'+file+'-'+w+'-'+download.suggestedFilename()
   await download.saveAs(target)
   let exported=JSON.parse(fs.readFileSync(target))
   report('saved',{target})
   checks.push({w,id,restored,changed,next,reveal,exported})
   console.log(w,restored,changed,JSON.stringify(exported).slice(0,550))
  }catch(e){errors.push({w,id,stage,error:e.message.slice(0,600),shot:await screen('blind-error')});console.log(w,stage,e.message.slice(0,300))}finally{save(file,{actions,errors,checks});await p.context().close()}
 }
})

