import {run,sample,saved} from './harness.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {writeFile} from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
const stage=process.argv[2] || 'a'
const report={}
const geometry=()=>({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,rects:Object.fromEntries(['.bar','#floor','#filter','#list','.tile[aria-pressed=true]','#room','#status','#note','#save','#next','#message'].map(q=>{const node=document.querySelector(q);if(!node)return [q,null]; const {x,y,width,height,bottom}=node.getBoundingClientRect();return [q,[x,y,width,height,bottom].map(Math.round)]}))})
await run(async({page,url})=>{
 for(const [width,height] of [[320,480],[320,568],[390,844],[1366,768],[1024,768],[375,667],[414,736],[1440,900]]){
  const p=await page(width,height)
  const inspect=async name=>{
    const k=stage+'-'+width+'x'+height+'-'+name
    const g=await p.evaluate(geometry)
    report[k]={...g}
    const shot=async(s='')=>p.screenshot({path:'output/'+k+s+'.png'})
    await shot()
    if ([480,844,768].includes(height)){
      const audit=await p.evaluate(auditInterface)
      report[k].audit=audit
      if ([320,1366].includes(width)){
        const axe=await new AxeBuilder({page:p}).analyze()
        report[k].axe=axe.violations.map(({id,nodes})=>[id,nodes.map(n=>n.target)])
      }
    }
    console.log(k,g.width,g.height, 'selected',g.rects['.tile[aria-pressed=true]'],'save bottom',g.rects['#save'][4], 'axe',JSON.stringify(report[k].axe||[]).slice(0,120))
    if([480,768].includes(height)&&[320,1366].includes(width)&&name==='import'){
      for(const includeRoot of [true,false]){
        const result=await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false})
        const geometry2=await p.evaluate(geometry)
        const audit=await p.evaluate(auditInterface)
        report[k+'-zoom'+includeRoot]={...geometry2,result,audit}
        await p.screenshot({path:'output/'+k+'-zoom'+includeRoot+'.png',fullPage:true})
        console.log('2x',includeRoot,geometry2.width,geometry2.height)
        await p.evaluate(restoreText)
      }
    }
  }
  await p.goto(url+'site/')
  await inspect('cold')
  await p.locator('#file').setInputFiles(sample)
  await p.waitForFunction(()=>document.getElementById('room').textContent.includes('交誼廳'))
  await inspect('import')
  await p.close()
 }
})
await writeFile('output/'+stage+'-views.json',JSON.stringify(report,null,2))
