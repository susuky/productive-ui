const run=require('./host.cjs'),fs=require('node:fs'),{AxeBuilder}=require('@axe-core/playwright')
const prefix=process.argv[2]||'audit'
run(async launch=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs'), {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for (const [w,h] of [[320,500],[390,700],[1152,770]]){
 const p=await launch(w,h,w<400)
 const save=(s,data)=>fs.writeFileSync('output/'+prefix+'-'+w+'-'+s+'.json',JSON.stringify(data))
 const snap=async s=>p.screenshot({path:'output/'+prefix+'-'+w+'-'+s+'.png'})
 const audit=async (s,axe=true)=>{
  await snap(s)
  const local=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
  const remote=axe?await new AxeBuilder({page:p}).analyze():null
  save(s,{local,remote})
  console.log(w,s,'findings',JSON.stringify(local.findings), 'axe',remote?JSON.stringify(remote.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])):'-', 'incomplete',remote?.incomplete.map(v=>v.id))
 }
 const scale=async state=>{
  for(const includeRoot of [true,false]){
   const s=state+(includeRoot?'-root':'-fixed')
   const actual=await p.evaluate(enlargeText,{factor:2,includeRoot})
   save(s+'-text',actual)
   const measure=await p.evaluate(()=>({size:[document.documentElement.scrollWidth,innerWidth],elements:['html','body','h1','#title','#total','#entry .primary'].map(sel=>[sel,getComputedStyle(document.querySelector(sel)).fontSize]),active:document.activeElement.id,clip:[...document.querySelectorAll('button,input,select,textarea,dialog,.fields,header,main')].filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+1).map(el=>[el.id||el.className,el.scrollWidth,el.clientWidth])}))
   console.log(w,s,JSON.stringify(measure),actual.fontMismatchCount)
   await audit(s,false)
   await p.evaluate(restoreText)
  }
 }
 await audit('entry')
 await scale('entry')
 if(w<400) {await p.click('#files');await audit('files');await p.keyboard.press('Escape')}
 await p.click('[data-id=h-6] button');await audit('editor')
 await p.fill('#total','8487.425');await audit('draft');await scale('draft')
 await p.fill('#at','2026-05-06T07:30');await p.click('#entry .primary');await audit('invalid')
 await p.fill('#at','2026-05-07T07:30');await p.click('#entry .primary');await audit('done')
 await p.context().close()
 }
})
