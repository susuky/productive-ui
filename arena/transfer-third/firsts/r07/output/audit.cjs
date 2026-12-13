const fs=require('node:fs')
const {AxeBuilder}=require('@axe-core/playwright')
const {auditInterface}=require('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs')
const label=process.argv[2]||'a'
require('./runner.cjs')(async({create,base})=>{
 const p=await create(1366,768)
 const checks=[]
 const audit=async(name,axe=true)=>{
   const report=await p.evaluate(auditInterface,{targetPx:44})
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(({id,nodes})=>[id,nodes.map(({target,failureSummary})=>({target,failureSummary}))]):[]
   console.log(name,report.observed,JSON.stringify(report.findings.slice(0,4)),report.findings.length,JSON.stringify(violations).slice(0,360))
   checks.push({name,report,violations})
 }
 const enlarge=async(name,width,height,mode)=>{
   await p.setViewportSize({width,height})
   const data=await p.evaluate(enlargeText,mode)
   await audit(name,false)
   checks.at(-1).type=data
   await p.screenshot({path:'output/'+label+'-'+name+'.png',fullPage:true})
   await p.evaluate(restoreText)
 }
 await p.goto(base+'site/')
 await audit('desktop')
 await p.setViewportSize({width:390,height:844});await audit('phone')
 await p.setViewportSize({width:320,height:480});await audit('320')
 await p.setInputFiles('#file','input/samples/evening-shift.json')
 await p.waitForFunction(()=>document.querySelector('#number').textContent==='交誼廳')
 await audit('import')
 await enlarge('double',320,480,2)
 await enlarge('fixed',320,480,{factor:2,includeRoot:false})
 await enlarge('deskfixed',1024,720,{factor:2,includeRoot:false})
 await p.setViewportSize({width:320,height:480});await p.selectOption('#filter','待修')
 await p.check('[value="完成"][name="status"]')
 await p.click('#save')
 await audit('outside')
 await p.selectOption('#floor','2F')
 await p.selectOption('#floor','3F')
 await audit('empty')
 const cdp = await p.context().newCDPSession(p)
 await p.click('#undo')
 await cdp.send('DOM.enable'); await cdp.send('CSS.enable')
 const doc=await cdp.send('DOM.getDocument')
 checks.push({fonts:{}})
 for(const selector of ['h1','#level','#number','#note','.name','#status label']) {
   const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector})
   if(nodeId)checks.at(-1).fonts[selector]=(await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts
 }
 console.log('fonts',checks.at(-1))
 fs.writeFileSync('output/'+label+'-audit.json',JSON.stringify(checks,null,2))
})
