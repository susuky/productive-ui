import {run,snap} from './run.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs'
const tag = process.argv[2]
const results = {}
const data = {name:'import.json',mimeType:'application/json',buffer:Buffer.from('{"meters":[],"readings":[]}')}
async function check(p,id,axe=true){
  const audit=await p.evaluate(auditInterface)
  const rules=axe ? (await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id, nodes:v.nodes.map(n=>[n.target,n.failureSummary])})):null
  results[id]={...audit,axe:rules}
  console.log(id, 'findings',audit.findings.length, audit.findings.length ? JSON.stringify(audit.findings.slice(0,2)): '', 'axe',rules?.length ? JSON.stringify(rules).slice(0,500):rules?.length)
  fs.writeFileSync('output/'+tag+'-audit.json',JSON.stringify(results,null,2))
}
await run(async start=>{
  await Promise.all([[1280,900],[390,844],[320,568]].map(async ([w,h])=>{
    const p=await start(w,h)
    for(const phase of ['initial','editor']) {
      if(phase==='editor') await p.locator('.flagged .editReading').first().click()
      await check(p,w+'-'+phase)
      for(const root of [true,false]){
        const id=w+'-'+phase+'-'+(root?'root':'fixed')
        await p.evaluate(enlargeText,root?2:{factor:2,includeRoot:false})
        await check(p,id,false)
        await snap(p,tag+'-'+id)
        await p.evaluate(restoreText)
      }
    }
    await p.keyboard.press('Escape')
    await p.click('#check')
    await check(p,w+'-filtered')
    await p.click('#explain')
    await check(p,w+'-about')
    await p.keyboard.press('Escape')
    if (w < 800) {
      await p.click('#filesToggle')
      await check(p,w+'-files')
      await p.keyboard.press('Escape')
    }
    await p.setInputFiles('#file',data)
    await p.waitForSelector('#replace[open]')
    await check(p,w+'-replace')
    await p.keyboard.press('Escape')
    await p.click('#add')
    await p.selectOption('#target','')
    await check(p,w+'-new')
  }))
})
