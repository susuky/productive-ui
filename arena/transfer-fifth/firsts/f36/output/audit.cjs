const run=require('./utils.cjs')
const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
const label=process.argv[2]||'audit'
run(async start=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const check=async ([width,height])=>{
 const {page,q,action,shot,open}=await start(width,height)
 const prefix=width+'-'+label+'-'
 const audit=async name=>{
 const result=await page.evaluate(auditInterface,{root:'#palette'})
 const axe=await new AxeBuilder({page}).include('#palette').include('#history_panel').analyze()
 const findings=result.findings
 console.log(prefix+name,'findings',findings.length,JSON.stringify(findings.slice(0,2)).slice(0,500),'axe',axe.violations.map(x=>[x.id,x.nodes.length,x.nodes[0].target]))
 fs.writeFileSync('output/'+prefix+name+'.json',JSON.stringify({result,axe:axe.violations},null,2))
 }
 const snap=name=>shot(label+'-'+name)
 await open()
 await action('#mainsail',{position:{x:41,y:49}})
 await snap('selected')
 await action('#pal-toggle')
 await snap('default')
 await audit('default')
 await action('#pal-new')
 await q('#pal-name').fill('Harbor')
 for(const c of ['#143C56','#43AC88','#EC705A','#F4BE42','#FFF4DE']){
 await q('#pal-hex').fill(c);await action('#pal-add')
 }
 await snap('new')
 await action('#pal-save')
 await snap('saved')
 await audit('saved')
 await action('#pal-edit')
 await snap('edit')
 await audit('edit')
 for(const opt of [2,{factor:2,includeRoot:false}]){
 const which=opt===2?'root':'fixed'
 await page.evaluate(enlargeText,opt)
 await snap('twice-'+which)
 const info=await page.evaluate(()=>{const panel=document.getElementById('palette_popup');return {w:panel.clientWidth,sw:panel.scrollWidth,sh:panel.scrollHeight,h:panel.clientHeight,body:document.body.scrollWidth}})
 console.log(prefix+which,info)
 await page.evaluate(restoreText)
 }
 await page.close()
 }
 await Promise.all([[320,480],[390,640],[1366,768]].map(check))
})
