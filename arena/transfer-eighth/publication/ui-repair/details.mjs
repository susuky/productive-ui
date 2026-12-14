import {run,tick,link,view} from '../independent-ui/common.mjs'
import {eyes} from '../independent-ui/hands.mjs'
const wave=process.argv[2]
await run(async(b,base)=>{
 await Promise.all([1440,390,320].map(async w=>{
 const r=eyes(b,base,'details-'+w+'-'+wave,w)
 const {act,press,observe,enter,check,record}=r
 const pick=async(s,key)=>{
 await act(s,'choose');await press(key)
 if(r.touch)await press('Enter')
 await tick(230)
 }
 const state=async(label,img=false)=>{
 await tick(180)
 const d=await r.p.evaluate(()=>{
 const get=s=>document.querySelector(s)
 return {arm:get('#prepare-arm').selectedOptions[0]?.text,task:get('#prepare-task').value,run:get('#run-select').selectedOptions[0]?.text,condition:get('#run-content h2').textContent,cmd:get('#prepare-command').textContent,setup:[...document.querySelectorAll('.run-setup dt')].map(e=>e.textContent),original:get('#run-content a[href*="/firsts/"][href$="/site"]')?.href,facts:get('#run-content .facts')?.innerText,notes:[...document.querySelectorAll('.run-history')].map(e=>({title:e.querySelector('summary').textContent,fields:[...e.querySelectorAll('dt')].map(d=>d.innerText),links:[...e.querySelectorAll('a')].map(a=>a.getAttribute('href')),scroll:e.scrollWidth,width:e.clientWidth,open:e.open,first:e.innerText.slice(0,680)}))}
 })
 return await observe(label,d,img,0)
 }
 try{
 await enter('?view=results&run=eighth-i25')
 await act('#conditions-tab','activate',true)
 check((await state('trial3',w===320&&wave==='a')).arm==='Productive UI · candidate','selected candidate shown')
 await pick('#prepare-task','ArrowDown')
 check((await state('candidate-tool')).run.startsWith('eighth-i35'),'candidate Trial 3 retained after task change')
 await pick('#prepare-arm','ArrowUp')
 const rel=await state('release-tool')
 check(rel.run.startsWith('eighth-i32')&&rel.cmd.endsWith('--condition release'),'release Trial 3 chosen directly')
 await pick('#prepare-arm','ArrowDown')
 const cand=await state('candidate-again')
 check(cand.run.startsWith('eighth-i35')&&cand.cmd.endsWith('--condition candidate'),'candidate chosen directly')
 await act('#runs-tab','activate',true)
 const url=r.p.url()
 await enter(url.slice(base.length),true)
 const copied=await state('shared')
 check(copied.run===cand.run&&copied.arm===cand.arm,'candidate link persists')
 await act('#run-content h2 a')
 await r.p.goBack()
 const back=await state('back-to-title')
 check(back.active[0]==='A'&&back.active[3].includes('candidate')&&back.active[5]>0&&back.active[5]<back.height,'title origin focused')
 const samples=wave==='b'?['i03','i08','i10','i11']:['i03','i07','i10','i33']
 for(const id of samples){
 await enter('?view=results&run=eighth-'+id)
 const first=await state(id+'-card')
 check(first.original?.endsWith('/firsts/'+id+'/site')&&first.facts.includes('Requested model')&&first.setup.includes('Requested model settings'),'requested labels and original '+id)
 for(const [i,group] of first.notes.entries()){
 const key=group.title.replace(' ','-')
 await act('.run-history summary:text-is("'+group.title+'")')
 const opened=await state(id+'-'+key,(wave==='a'&&w===320&&['i03-Preview-history','i07-Build-notes','i33-Build-notes'].includes(id+'-'+key))||(wave==='a'&&w===1440&&id==='i10'&&key==='Review-history'))
 const entry=opened.notes[i]
 check(entry.open&&entry.width===entry.scroll&&opened.width===opened.scroll&&entry.links.length>0,'readable history '+id+' '+key)
 if(key==='Preview-history'){
 const attemptText=await r.p.locator('.run-history[open]').innerText()
 record('first and reviewed preview labels',{id,attemptText})
 check((attemptText.match(/first attempt /g)||[]).length>=6,'first status distinguished from reviewed previews')
 check(entry.fields.length===3&&entry.links.filter(u=>u.endsWith('.webp')).length===6,'all viewports and published images')
 }
 if(key==='Build-notes'&&['i07','i33'].includes(id)){
 check(entry.fields.includes(id==='i07'?'Interruptions':'Interventions')&&!entry.fields.includes(id==='i07'?'Interventions':'Interruptions'),'separate interruption / intervention fields')
 }
 await act('.run-history summary:text-is("'+group.title+'")')
 }
 await act('#run-content .run-setup summary')
 const text=await r.p.locator('.run-setup').innerText()
 record('provenance requested',{id,text})
 check(text.includes('Requested model settings')&&text.includes('max'),'settings displayed')
 }
 await enter('?view=blind&task=eighth-tool-loans&state=active&viewport=short&pair=eighth-i02%2Ceighth-i05')
 const pair=async label=>observe(label,{urls:await r.p.locator('#pair img').evaluateAll(ls=>ls.map(e=>e.getAttribute('src')))},false,0)
 const a=await pair('explicit-pair')
 await act('#shuffle')
 const z=await pair('new-pair')
 check(a.urls.length===2&&a.urls[0].includes('i02-320x480-active')&&a.urls[1].includes('i05-320x480-active'),'ordered explicit pair')
 check(z.urls.length===2&&!z.urls.every(p=>a.urls.includes(p)),'shuffle changes pair')
 await r.p.reload();await tick(320)
 const again=await pair('reload-shuffled')
 check(again.urls.join()===z.urls.join(),'unvoted shuffled pair survives reload')
 await enter('?view=conditions&task=queue&arm=productive-ui')
 const old=await state('legacy-template')
 check(old.arm==='Productive UI'&&!old.cmd.includes('--condition')&&old.cmd.includes(' --task queue --arm productive-ui --id productive-ui-queue-1 '),'unchanged queue template')
 r.record('finished');console.log('finished',w)
 }catch(e){await r.fail(e)}finally{await r.close()}
 }))
})

