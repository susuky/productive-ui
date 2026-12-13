import {session} from './session.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2]
await session(async(browser,url)=>{
  const context=await browser.newContext({viewport:{width:320,height:568},hasTouch:true})
  const p=await context.newPage()
  p.setDefaultTimeout(3000)
  p.on('pageerror',e=>console.log('error',e.message))
  await p.goto(url);await p.waitForSelector('#paper [data-id]')
  const capture=async(name,axe=false)=>{
    await p.screenshot({path:'output/'+tag+name+'.png'})
    const report=await p.evaluate(auditInterface)
    const issues=axe?(await new AxeBuilder({page:p}).analyze()).violations:[]
    console.log(name, JSON.stringify(report.findings).slice(0,350), issues.map(i=>i.id+':'+i.nodes[0].target))
    await writeFile('output/'+tag+name+'.json',JSON.stringify({report,issues},null,2))
  }
  for(const [width,height] of [[320,568],[390,844],[1280,800],[680,380],[960,660]]){
    await p.setViewportSize({width,height})
    await p.reload();await p.waitForSelector('#paper [data-id]')
    await capture(width,width===320||width===1280)
    if(width===320||width===390||width===1280){
      await p.locator('[data-sticker="studio-21"]').tap()
      await p.locator('input[name=x]').fill('100')
      await p.locator('#text').fill('Studio day')
      await capture('edit'+width)
      await p.locator('input[name=x]').blur()
      for(const includeRoot of [true,false]){
        await p.evaluate(enlargeText,{factor:2,includeRoot})
        await capture('zoom'+width+includeRoot)
        await p.evaluate(restoreText)
      }
    }
  }
})

