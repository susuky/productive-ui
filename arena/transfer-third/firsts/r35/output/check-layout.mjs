import {run,shot,example} from './session.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2] || 'first'
await run(async({make})=>{
 for(const [w,h] of [[320,568],[390,844],[1366,768]]){
  const p=await make(w,h)
  for(const mode of ['default','import']){
   if(mode==='import'){
    await p.locator('#file').setInputFiles('input/samples/evening-shift.json')
    await p.getByText(/已匯入/).waitFor()
   }
   const opts={root:'body',minTextPx:12,targetPx:24}
   const rendered=await p.evaluate(auditInterface,opts)
   const axe=await new AxeBuilder({page:p}).analyze()
   const stem=tag+'-audit-'+w+'-'+mode
   await writeFile('output/'+stem+'.json',JSON.stringify({opts,rendered,axe},null,2))
   console.log(w,mode,rendered.findings.length,'findings',JSON.stringify(rendered.findings.slice(0,2)),axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,2)]),axe.incomplete.map(n=>n.id))
  }
  for(const [mode,opt] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
   const stem=tag+'-large-'+w+'-'+mode
   const read=await p.evaluate(enlargeText,opt)
   const bounds=await p.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,boxes:[...document.querySelectorAll('button,select,textarea,.choices label')].filter(e=>e.clientWidth>0 && e.scrollWidth>e.clientWidth+1).map(e=>[e.outerHTML.slice(0,45),e.clientWidth,e.scrollWidth])}))
   await writeFile('output/'+stem+'.json',JSON.stringify({read,bounds},null,2))
   await p.screenshot({path:'output/'+stem+'.png',fullPage:true})
   console.log(w,mode,bounds)
   await p.evaluate(restoreText)
  }
  await p.context().close()
 }
})
