const {test,file,save}=require('./snapshot.cjs'),fs=require('node:fs'),path=require('node:path')
test('docs',async({start})=>{
const old=!!process.env.ARENA_BEFORE,label=old?'old':'current'
const report={utc:new Date(),historical:old,journeys:[]}
if(!old){
 const {p,env,errors,press}=await start(1440,900,'arena/?view=results&run=transfer2-r03')
 const menu=p.getByRole('combobox',{name:'Run'})
 await menu.focus();await press('ArrowDown');await p.waitForTimeout(250)
 report.keyboardChange=await p.evaluate(()=>({
  option:document.querySelector('#run-select').selectedOptions[0].textContent,
  value:document.querySelector('#run-select').value,
  run:new URL(location.href).searchParams.get('run'),
  product:document.querySelector('#run-content h2 a')?.getAttribute('href'),
  raw:Array.from(document.querySelectorAll('#run-content a')).find(a=>a.textContent==='Raw observations')?.getAttribute('href')
 }))
 console.log(report.keyboardChange)
 const rows=await menu.evaluate(sel=>{
   const observations=[]
   for(let option of sel.options){
    sel.value=option.value;sel.dispatchEvent(new Event('change',{bubbles:true}))
    const card=document.querySelector('#run-content'), heading=card.querySelector('h2'),a=heading.querySelector('a')
    const links=Array.from(card.querySelectorAll('a'))
    observations.push({id:option.textContent.split(' · ')[0],run:new URL(location.href).searchParams.get('run'),label:heading.textContent,href:a?.getAttribute('href')||null,name:a?.getAttribute('aria-label')||null,detail:links.find(l=>l.textContent==='Open isolated preview')?.getAttribute('href')||null,raw:links.find(l=>l.textContent==='Raw observations')?.getAttribute('href')||null})
   }
   return observations
 })
 const observed={total:rows.length,links:rows.filter(a=>a.href).length,plain:rows.filter(a=>!a.href).map(a=>a.id),mismatch:[],errors}
 for(let a of rows){
   let fileExists=str=>fs.existsSync(path.resolve('docs/arena',str))
   if(a.run!==a.id || a.href!==a.detail || a.href&&(!fileExists(a.href)||a.name!=='Open preview: '+a.label) || !a.raw || !fileExists(a.raw))observed.mismatch.push(a)
 }
 report.sweep=observed
 console.log(observed.total,observed.links,observed.plain,observed.mismatch.length,observed.mismatch.slice(0,2))
 save('all-options.json',rows)
 await env.close()
}
for(let [w,h] of [[1440,900],[390,640],[320,480]])for(let run of ['fifth-f01','transfer2-r03','queue-v08-productive-ui-2','audio-regions-candidate-2-common-adapter-replay','fifth-f03','fifth-f05']){
 const {p,env,shot,errors}=await start(w,h,'arena/?view=results&run='+run)
 const m=await p.evaluate(()=>{
  const c=document.querySelector('#run-content'),el=c.querySelector('h2 a'),foot=[...c.querySelectorAll('a')].find(a=>a.textContent==='Open isolated preview')
  const get=e=>{if(!e)return null;let b=e.getBoundingClientRect();return {top:b.top,height:b.height,bottom:b.bottom,extraToFullyExpose:Math.max(0,Math.ceil(b.bottom-innerHeight)),href:e.getAttribute('href')}}
  return {title:get(el),previous:get(foot),section:c.querySelector('.summary').getBoundingClientRect().height,scrollY,overflow:document.documentElement.scrollWidth-innerWidth}
 })
 if(w===320&&run==='fifth-f01')await shot(label+'-matched-short')
 report.journeys.push({w,h,run,errors,...m})
 await env.close()
}
console.log(label,report.journeys.filter(i=>i.w===320).map(i=>[i.run,i.title?.extraToFullyExpose,i.previous.extraToFullyExpose,i.section]))
save('matched-'+label+'.json',report)
})
