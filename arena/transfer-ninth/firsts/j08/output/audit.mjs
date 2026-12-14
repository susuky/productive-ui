import {run} from './harness.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2] || 'first'
await run(async open=>{
 const results={}
 async function audit(p,name,shot=true,axe=true) {
  const key=tag+'-'+name
  if(shot) await p.screenshot({path:'output/'+key+'.png'})
  const findings=await p.evaluate(auditInterface,{root:'#desk',minTextPx:12,targetPx:24})
  const layout=await p.evaluate(()=>Object.fromEntries(['#rows','#page','.entry','#target','#problem','#approve','#draft','#status','.bar','#filter'].map(id=>{
    const el=document.querySelector(id)
    const {x,y,width,height}=el.getBoundingClientRect()
    return [id,[x,y,width,height,el.scrollWidth,el.scrollHeight,parseFloat(getComputedStyle(el).fontSize)].map(Math.round)]
  })))
  const issues=axe?(await new AxeBuilder({page:p}).analyze()).violations:[]
  results[key]={findings,layout,issues}
  console.log(key,JSON.stringify(layout),findings.findings.length,findings.findings.slice(0,3),issues.map(i=>[i.id,i.nodes[0].target]))
  await writeFile('output/'+tag+'-report.json',JSON.stringify(results,null,2))
 }
 for(const [width,height] of [[320,480],[1440,900],[390,640]]) {
  const p=await open(width,height)
  await audit(p,width+'-start')
  if(width<500) await p.getByRole('button',{name:/Edit tour.progress/}).tap()
  else await p.keyboard.press('Alt+ArrowDown')
  await audit(p,width+'-editor')
  if(width===320){
   await p.fill('#target','第 {index} 站，共 {index} 站')
   await p.tap('#approve')
   await audit(p,'320-error')
   await p.tap('#files')
   await audit(p,'320-files',false)
   await p.tap('#files')
  }
  for(const setting of [2,{factor:2,includeRoot:false}]) {
   await p.evaluate(enlargeText,setting)
   await audit(p,width+(setting===2?'-root':'-fixed'),false,false)
   await p.evaluate(restoreText)
  }
  await p.context().close()
 }
})
