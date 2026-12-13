const {here,source,snap,run}=require('./runner.cjs'),fs=require('node:fs'),path=require('node:path'),{AxeBuilder}=require('@axe-core/playwright')
const save=(name,data)=>fs.writeFileSync(path.join(here,name+'.json'),JSON.stringify(data))
const trial=process.argv[2]||'audit'
run(async({open})=>{
 const {enlargeText,restoreText,observeEnlargedText}=await import('../guide/scripts/text-enlargement.mjs')
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 for(const [w,h] of [[320,430],[1344,768]]){
 const p=await open(w,h,w<500)
 const label=trial+'-'+w+'-'
 async function inspect(root,state){
 const options={root,minTextPx:12,targetPx:24}
 const rendered=await p.evaluate(auditInterface,options)
 const axe=await new AxeBuilder({page:p}).include(root).analyze()
 save(label+state,{options,rendered,axe})
 console.log(w,state,'rendered',rendered.findings.length,rendered.findings.slice(0,3),'axe',axe.violations.map(v=>v.id+': '+v.nodes[0].target),'incomplete',axe.incomplete.map(v=>v.id))
 await snap(p,label+state)
 }
 await inspect('#navbar','bar')
 await p.click('#versionsbutton')
 await inspect('#versions','empty')
 await p.fill('#version-name','    ')
 await p.click('#new-version button')
 await inspect('#versions','error')
 await p.fill('#version-name','正式核准 · Team review')
 await p.click('#new-version button')
 await p.click('#close-versions')
 await p.click('.CodeMirror');await p.keyboard.press('Control+a');await p.keyboard.insertText(source)
 await p.click('#versionsbutton')
 await p.fill('#version-name','FinalCopyWithAnExceptionallyLongUnbrokenNameFromFriday')
 await p.click('#new-version button')
 await inspect('#versions','list')
 await p.click('#version-list button:last-child')
 await inspect('#versions','diff')
 for(const [mode,scale] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
   const before=await p.evaluate(enlargeText,scale)
   const bounds=await p.evaluate(()=>[document.documentElement,document.body,...document.querySelectorAll('dialog[open],#versions-title,#version-name,#restore,#diff,#counts,#version-list')].map(e=>({el:e.id||e.nodeName,width:e.clientWidth,scrollWidth:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight,font:getComputedStyle(e).fontSize})))
   console.log(w,mode,JSON.stringify(bounds))
   await snap(p,label+mode)
   if(w===320)await p.tap('#back-to-list')
   else await p.click('#version-list button:first-child')
   await snap(p,label+mode+'-return')
   const after=await p.evaluate(observeEnlargedText,'selection-change')
   save(label+mode,{before,bounds,after})
   await p.evaluate(restoreText)
   await p.click('#version-list button:last-child')
 }
 if(w===320)await p.tap('#back-to-list')
 await p.setInputFiles('#json-file',path.join(here,'transfer.json'));await p.waitForSelector('#transfer[open]')
 await inspect('#transfer','replace')
 await p.close()
 }
}).catch(e=>{console.error(e);process.exitCode=1})
