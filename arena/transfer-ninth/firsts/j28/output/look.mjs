import {page,close} from './env.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const stage=process.argv[2]||'first'
async function review(p,id,axe=true){
 const results=await p.evaluate(auditInterface)
 const issues=axe?(await new AxeBuilder({page:p}).analyze()).violations:[]
 console.log(id,results.viewport,'findings',results.findings.length,JSON.stringify(results.findings.slice(0,2)),issues.map(z=>[z.id,z.nodes[0]?.target]))
 await writeFile('output/'+id+'.json',JSON.stringify({results,issues},null,2))
}
try{
 for(const [w,h] of [[1440,900],[320,480],[390,640]]){
 const id=stage+w,p=await page(w,h)
 await p.screenshot({path:'output/'+id+'.png'})
 console.log(await p.locator('#summary').innerText())
 await review(p,id)
 await p.locator('#pick-1')[w<800?'tap':'click']()
 await review(p,id+'pick')
 if(w===320)await p.screenshot({path:'output/'+id+'pick.png'})
 await p.locator('[data-code="I09"]').click()
 await p.locator('#setup').click()
 await review(p,id+'setup')
 if(w<800)await p.locator('#stock').click()
 if(w===390)await p.screenshot({path:'output/'+id+'stock.png',fullPage:true})
 await review(p,id+'stock')
 await p.locator('#sheet').click()
 await review(p,id+'sheet')
 await p.keyboard.press('Escape')
 await p.locator('#stripes').click()
 for(const [type,config] of [['zoom',2],['large',{factor:2,includeRoot:false}]]){
  await p.evaluate(enlargeText,config)
  await review(p,id+type,false)
  if(w===320&&type==='large')await p.screenshot({path:'output/'+id+type+'.png'})
  await p.evaluate(restoreText)
 }
 await p.close()
 }
}finally{await close()}
