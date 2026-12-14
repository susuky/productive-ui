import {run, sizes} from './run.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText, restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'
const tag=process.argv[2]||'first'
await run(async(open)=>{
 for(const size of sizes){
 const p=await open(size)
 const shot=async name=>{
  const file=tag+size[0]+name
  await p.screenshot({path:'output/'+file+'.png'})
  const audit=await p.evaluate(auditInterface)
  const axe=await new AxeBuilder({page:p}).analyze()
  const issues=axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
  console.log(file, JSON.stringify(audit.findings).slice(0,400),JSON.stringify(issues).slice(0,350))
  await fs.writeFile('output/'+file+'.json', JSON.stringify({audit,violations:axe.violations},null,2))
 }
 await p.locator('#entry-1').waitFor()
 await shot('list')
 if(size[0]<700)await p.tap('#entry-3')
 else await p.click('#entry-3')
 await shot('edit')
 for (const factor of [2,{factor:2,includeRoot:false}]) {
  await p.evaluate(enlargeText,factor)
  const audit=await p.evaluate(auditInterface)
  await fs.writeFile('output/'+tag+size[0]+'-text'+(factor===2?'Root':'Fixed')+'.json', JSON.stringify(audit,null,2))
  console.log('200%',JSON.stringify(audit.findings).slice(0,250),await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]))
  await p.evaluate(restoreText)
 }
 await p.context().close()
 }
})
