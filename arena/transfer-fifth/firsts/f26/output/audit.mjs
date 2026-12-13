import {walk} from './browser.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const dir='output/'+(process.argv[2]||'initial')
const docs={}
await walk(async page=>{
  for(const [w,h] of [[1280,800],[390,844],[320,568],[800,640]]) {
    const p=await page(w,h)
    const snap=async(name,axe=true,zoom=false)=>{
      const tag=w+'-'+name
      await p.screenshot({path:dir+'/'+tag+'.png'})
      const render=await p.evaluate(auditInterface)
      const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target.join('/'))]):[]
      docs[tag]={render,violations}
      console.log(tag, JSON.stringify([render.findings.slice(0,4),violations]).slice(0,700))
      if(zoom) for(const includeRoot of [true,false]){
        const zoomName=tag+(includeRoot?'-root':'-fixed')
        await p.evaluate(enlargeText,includeRoot?2:{factor:2, includeRoot})
        await p.screenshot({path:dir+'/'+zoomName+'.png'})
        const zoomResult=await p.evaluate(auditInterface)
        docs[zoomName]=zoomResult
        console.log(zoomName, zoomResult.findings.length,JSON.stringify(zoomResult.findings.slice(0,2)).slice(0,280))
        await p.evaluate(restoreText)
      }
      await writeFile(dir+'/audit.json',JSON.stringify(docs,null,2))
    }
    await snap('log',true,true)
    await p.locator('#check').click()
    await snap('checks',w===320)
    await p.locator('.edit').first().click()
    await snap('edit',true,true)
    await p.fill('#total','8450.003')
    await snap('dropPreview',false)
    await p.locator('#entry .primary').click()
    await snap('drop',true)
    await p.locator('#undo').click()
    if(w<700){
      await p.locator('#files').click()
      await snap('files',true)
      await p.keyboard.press('Escape')
    }
    await p.locator('#meter').selectOption('G1')
    await snap('garden',false)
    await p.locator('#add').click()
    await p.selectOption('#target','')
    await snap('new',true)
    await p.close()
  }
})
