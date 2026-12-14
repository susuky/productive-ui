import {test,sizes} from './test-lib.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2]
await test('site',async open=>{
 for(const size of sizes){
  const p=await open(size)
  const w=size[0]
  async function audit(state,axe=true) {
   const data=await p.evaluate(auditInterface)
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]):[]
   await writeFile('output/'+tag+'-'+w+'-'+state+'.json',JSON.stringify({...data,violations},null,2))
   const counts=data.findings.reduce((o,v)=>{o[v.rule]=(o[v.rule]||0)+1;return o},{})
   console.log(w,state,counts,JSON.stringify(violations).slice(0,400),JSON.stringify(data.findings.filter(f=>f.rule!=='small-text'&&f.kind!=='svg-text')).slice(0,350))
  }
  await audit('start')
  await p.locator('[data-id=studio-21]')[w===1440?'click':'tap']()
  await p.fill('[name=x]','96');await p.keyboard.press('Enter')
  await audit('overlap')
  await p.click('summary')
  await audit('menu')
  await p.keyboard.press('Escape')
  if(w<700){
   await p.tap('#choose')
   await audit('inventory')
   await p.tap('#close-list')
   await p.tap('#edit-words')
   await audit('copy')
   await p.tap('#done')
  }
  for(const [label,options] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
   await p.evaluate(enlargeText,options)
   await p.screenshot({path:'output/'+tag+'-'+w+'-'+label+'.png'})
   await audit(label,false)
   await p.evaluate(restoreText)
  }
  await p.context().close()
 }
})
