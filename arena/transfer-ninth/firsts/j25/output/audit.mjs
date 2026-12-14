import {run} from './browse.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'first'
await run(async open=>{
 for(const [w,h] of [[1440,900],[320,480],[390,640]]){
  const p=await open(w,h)
  await p.waitForSelector('#rows li')
  const snap=async s=>p.screenshot({path:'output/'+tag+w+s+'.png'})
  await snap('')
  const scan=async s=>{
    const a=await p.evaluate(auditInterface,{root:'#app',minTextPx:12,targetPx:24})
    const axes=await new AxeBuilder({page:p}).analyze()
    await writeFile('output/'+tag+w+s+'.json',JSON.stringify({a,violations:axes.violations},null,2))
    console.log(w,s,JSON.stringify(a).slice(0,450),axes.violations.map(e=>[e.id,e.nodes[0]?.target]).flat())
  }
  await scan('')
  const act=async selector=>p.locator(selector)[w===1440?'click':'tap']()
  await act('[data-action="lot"][data-i="1"]')
  if(w===320)await snap('picker')
  await scan('picker')
  await act('[data-code="I09"]')
  if(w<720) await act('[data-action="stock"]')
  await snap('stock')
  await scan('stock')
  await act('[data-action="setup"]')
  if(w===390)await snap('setup')
  await scan('setup')
  for(const options of [2,{factor:2,includeRoot:false}]){
    await p.evaluate(enlargeText,options)
    console.log(w,options,'zoom width',await p.evaluate(()=>document.documentElement.scrollWidth))
    await p.evaluate(restoreText)
  }
 }
})
