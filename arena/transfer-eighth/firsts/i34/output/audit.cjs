const {AxeBuilder}=require('@axe-core/playwright')
const fs=require('node:fs')
require('./runner.cjs')(async({context,dims})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const result=[]
 for(const dim of dims){
   const {c,p}=await context(dim),w=dim[0]
   const hit=id=>w<800?p.tap(id):p.click(id)
   async function review(name){
     const audit=await p.evaluate(auditInterface)
     const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])
     const list=report=>{const out={};for(const f of report.findings) {const code=f.rule;out[code]=(out[code]||0)+1}return out}
     console.log(w,name,'audit',list(audit),'axe',axe)
     if(audit.findings.length)console.log('first',audit.findings[0])
     result.push({w,name,audit,axe})
     for(const option of [2,{factor:2,includeRoot:false}]){
       await p.evaluate(enlargeText,option)
       const a=await p.evaluate(auditInterface)
       const issues=await p.evaluate(()=>[...document.querySelectorAll('body,main,h1,.mast,#prompt,#rows,.fields,#editor,#fileMenu,.controls,.bar,.select,.tools,.sheet-heading,#go,.topline,.upcoming,.signal,.tag,.detail')].filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+1).map(x=>[x.id||x.className||x.tagName,x.clientWidth,x.scrollWidth]).slice(0,7))
       console.log(w,name,JSON.stringify(option),list(a),issues)
       result.push({w,name,option,issues,a})
       await p.evaluate(restoreText)
     }
   }
   if(w<800)await hit('#sheetButton')
   await hit('[data-next="C-017"]')
   await review('desk')
   await hit('#activeEdit')
   await review('edit')
   await hit('.cancel')
   if(w<800){await hit('#sheetButton');await review('sheet')}
   await hit('#files')
   await review('files')
   await c.close()
   fs.writeFileSync('output/'+(process.argv[2]||'audit')+'.json',JSON.stringify(result,null,2))
 }
})
