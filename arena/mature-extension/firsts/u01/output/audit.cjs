const {run,file,download}=require('./common.cjs')
const {AxeBuilder}=require('@axe-core/playwright')
const dir=process.argv[2]||'output/checks'
run(async({page,fs,assert})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 fs.mkdirSync(dir,{recursive:true})
 const write=(name,val)=>fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(val))
 for (let [w,h] of [[320,440],[1280,760]]){
  const p=await page(w,h,w===320)
  const operate=s=>p.locator(s)[w===320?'tap':'click']()
  const take=async label=>p.screenshot({path:dir+'/'+w+'-'+label+'.png'})
  const audit=async (id,selector)=>{
   await take(id)
   const config={root:selector,minTextPx:12,targetPx:24}
   const res=await p.evaluate(auditInterface,config)
   const axe=await new AxeBuilder({page:p}).include(selector).analyze()
   write(w+'-'+id,{config,w,h,res,axe})
   fs.writeFileSync(dir+'/'+w+'-'+id+'.txt',await p.locator(selector).ariaSnapshot())
   console.log(w,id,'audit',res.findings.length,JSON.stringify(res.findings.slice(0,2)).slice(0,380),'axe',axe.violations.map(x=>[x.id,x.nodes[0]?.target,x.nodes.length]),'incomplete',axe.incomplete.map(x=>x.id))
  }
  await audit('nav','#navbar')
  await operate('#versions-button')
  await audit('empty','#versions')
  await operate('.name-row button')
  await audit('invalid','#versions')
  await file(p,'#import-json','output/third/open-compare.json',w===320?'tap':'click')
  await p.locator('#transfer').waitFor()
  await audit('confirm','#transfer')
  await operate('#accept-transfer')
  await operate('#versions-button')
  await audit('list','#versions')
  await operate('.version-row >> nth=1')
  await audit('diff','#versions')
  for(const [mode,opt] of [['root',2],['fixed',{factor:2,includeRoot:false}],['direct',{factor:2,directText:true}]]){
   const label=w+'-'+mode
   const start=await p.evaluate(enlargeText,opt)
   await take('diff-'+mode)
   const frame=await p.evaluate(()=>Object.fromEntries(['#versions-button','#versions','#versions header','#version-form','#chosen','#restore','#lines'].map(sel=>{
     const a=document.querySelector(sel)
     const {width,height,x,y}=a.getBoundingClientRect()
     return [sel,{x,y,width,height,scrollWidth:a.scrollWidth,clientWidth:a.clientWidth,font:getComputedStyle(a).fontSize}]
   })))
   await operate('#next-change')
   if(w===320)await operate('#versions-back')
   await operate('.version-row >> nth=0')
   const observed=await p.evaluate(observeEnlargedText,'select-second')
   await p.evaluate(restoreText)
   if(w===320)await operate('#versions-back')
   await operate('.version-row >> nth=1')
   const repeat=await p.evaluate(enlargeText,opt)
   if(w===320){
     await operate('#versions-back')
     await take('list-'+mode)
   }
   write(label,{start,frame,observed,repeat})
   console.log(label,'mismatch',start.fontMismatchCount,'rerender',observed.addedCount,'overflow',Object.entries(frame).filter(([key,x])=>x.scrollWidth>x.clientWidth+1).map(x=>x[0]))
   await p.evaluate(restoreText)
   if(w===320)await operate('.version-row >> nth=1')
  }
  await operate('#restore')
  await audit('done','#feedback')
  await p.context().close()
 }
})
