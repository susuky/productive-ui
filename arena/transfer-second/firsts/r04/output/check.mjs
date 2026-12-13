import {run} from './run.mjs'
import {writeFile} from 'node:fs/promises'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
await run(async (b,url)=>{
 const images=process.argv[2]||'first'
 const ctx=await b.newContext({hasTouch:true})
 const p=await ctx.newPage()
 p.on('pageerror',e=>console.error(e))
 p.setDefaultTimeout(3000)
 await p.goto(url+'site/')
 await p.waitForSelector('#list button')
 const shot=name=>p.screenshot({path:'output/'+images+'-'+name+'.png'})
 const sizes=[[1366,840],[390,844],[320,568],[768,768],[1024,670]]
 const reports={}
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height})
   await p.locator('#list button').first().tap()
   await shot(width)
   await p.locator('#paper [data-id=studio-21]').tap()
   await shot(width+'-active')
   const measure=()=>p.evaluate(()=>({width:document.body.scrollWidth,height:document.body.scrollHeight,targets:Object.fromEntries(['#paper','#text','#list','#left','#nudge','#project'].map(s=>{const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();return [s,[x,y,width,height].map(Math.round)]}))}))
   const metrics=await measure()
   const audit=await p.evaluate(auditInterface)
   console.log(width,JSON.stringify(metrics),audit.findings?.length,JSON.stringify(audit.findings?.slice(0,3)).slice(0,400))
   reports[width]={metrics,audit}
   if(width===1366 || width===320){
    const axe=await new AxeBuilder({page:p}).analyze()
    reports[width].violations=axe.violations
    console.log('axe',axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,3)]))
    for(const scale of [2,{factor:2,includeRoot:false}]){
       await p.evaluate(enlargeText,scale)
       const enlarged=await measure()
       const key=scale===2?'root':'fixed'
       reports[width][key]={enlarged,audit:await p.evaluate(auditInterface)}
       console.log(key,JSON.stringify(enlarged))
       await shot(width+'-'+key)
       await p.evaluate(restoreText)
    }
   }
 }
 await writeFile('output/'+images+'-metrics.json',JSON.stringify(reports,null,2))
})
