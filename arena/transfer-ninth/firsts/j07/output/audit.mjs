import {run,desktop,phone,tiny,shot} from './testkit.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright';
import fs from 'node:fs'
const v=process.argv[2]||'v1';
await run(async open=>{
 for (let [name,dims] of Object.entries({tiny,desktop,phone})) {
  const p=await open(dims);await p.locator('#row-5').waitFor()
  const check=async(surface,axe=true)=>{
   const audit=await p.evaluate(auditInterface)
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(a=>[a.id,a.nodes.map(n=>n.target)]):[]
   fs.writeFileSync('output/'+v+'-'+name+'-'+surface+'.json',JSON.stringify({audit,violations},null,2));
   console.log(name,surface,'width: ',await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]),'audit:',audit.findings?.length,'axe:',JSON.stringify(violations).slice(0,300));
  }
  await check('first')
  for(const opt of [2,{factor:2,includeRoot:false}]){
   await p.evaluate(enlargeText,opt);const mode=opt===2?'root':'fixed';if(name==='tiny'&&mode==='fixed')await shot(p,v+'-fixed')
   await check(mode,false)
   await p.evaluate(restoreText)
  }
  await p.locator('[data-act=setup]:visible').first().click()
  await check('setup');await p.keyboard.press('Escape')
  await p.locator('#row-1 [data-act=pick]').click()
  await check('pick');await p.keyboard.press('Escape')
  if(name!=='desktop'){
    await p.locator('nav [data-act=stock]').tap();
    await check('stock');await p.locator('[data-act=menu]').tap()
  }
  await p.locator('[data-act=sheet]:visible').first().click();await check('sheet')
  await p.context().close()
 }
})
