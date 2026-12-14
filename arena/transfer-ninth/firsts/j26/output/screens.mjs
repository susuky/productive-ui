import {withSite,current} from './context.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const label=process.argv[2]||'round1'
const report={}
async function inspect(p,id) {
 const audit=await p.evaluate(auditInterface)
 const axe=await new AxeBuilder({page:p}).analyze()
 const problem=axe.violations.map(v=>({id:v.id,n:v.nodes.length,first:v.nodes[0]}))
 console.log(id,'axe',problem.map(v=>[v.id,v.n]),'findings',audit.findings.length,JSON.stringify(audit.findings[0])?.slice(0,300))
 report[id]={problem,audit}
 if(id.includes('320')||id.includes('1440')){
  for(const x of [2,{factor:2,includeRoot:false}]){
    const resized=await p.evaluate(enlargeText,x)
    const audit2=await p.evaluate(auditInterface)
    const geometry=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...['#editor','footer','#target','#approve'].map(s=>{const e=document.querySelector(s);return [s,e.offsetWidth,e.scrollWidth,e.offsetHeight,e.scrollHeight,e.getBoundingClientRect().y]})])
    console.log('enlarged',JSON.stringify(x),JSON.stringify(geometry),audit2.findings.length)
    report[id]['zoom'+typeof x]={geometry,audit2}
    await p.evaluate(restoreText)
  }
 }
}
await withSite(async({pageFor})=>{
 for(const [w,h] of [[320,480],[1440,900],[390,640]]){
  const p=await pageFor(w,h)
  const shot=n=>p.screenshot({path:'output/'+label+'-'+w+'-'+n+'.png'})
  await shot('list')
  if(process.argv[3])await inspect(p,'list-'+w)
  if(w<500)await p.tap('#review');else await p.keyboard.press('Alt+r')
  console.log(await p.locator('#mode').innerText(),await p.locator('#key').innerText())
  if(w<500){await p.tap('#skip');await p.tap('#skip')}
  else{await p.keyboard.press('Alt+ArrowRight');await p.keyboard.press('Alt+ArrowRight')}
  console.log('tour',await p.locator('#key').innerText(),await p.locator('#target').inputValue())
  await shot('review')
  if(process.argv[3])await inspect(p,'review-'+w)
  await p.fill('#target','兩次 {index} {index} {ghost}')
  await p.click('#approve')
  console.log('invalid',await p.textContent('#problem'))
  if(w===320)await shot('invalid')
  await p.context().close()
 }
})
await writeFile('output/'+label+'-analysis.json',JSON.stringify(report,null,2))
