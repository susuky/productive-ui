import {session} from './session.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText, restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const all={}
await session(async (browser, url)=>{
 const context=await browser.newContext({viewport:{width:1366,height:768},hasTouch:true})
 const page=await context.newPage()
 page.on('pageerror',e=>console.log('pageerror',e.message))
 page.setDefaultTimeout(3000)
 await page.goto(url+'site/')
 const axe=async name=>{
   const {violations}=await new AxeBuilder({page}).analyze()
   console.log(name,'axe',JSON.stringify(violations.map(v=>[v.id,v.nodes.map(n=>n.target)])))
   all[name+'-axe']=violations
 }
 const check=async name=>{
  const audit=await page.evaluate(auditInterface, {targetPx:44})
  const sizes=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,...['#list','#details','#room','.filters','.actions'].map(s=>{const el=document.querySelector(s);return el.scrollWidth-el.clientWidth})])
  console.log(name, 'layout',sizes.join(','),'findings',audit.findings.length,JSON.stringify(audit.findings.slice(0,3)))
  all[name]={audit,sizes}
  await page.screenshot({path:'output/'+name+'.png',fullPage:true})
 }
 await check('audit-cold')
 await axe('desktop-cold')
 await page.locator('#file').setInputFiles('input/samples/evening-shift.json')
 await page.waitForFunction(()=>document.getElementById('room').textContent.includes('交誼廳'))
 for(const [width,height] of [[1366,768],[390,844],[320,480]]){
  await page.setViewportSize({width,height})
  const name='audit-'+width
  await check(name)
  if(width===320)await axe(name)
  for (const style of [2,{factor:2,includeRoot:false}]){
    const tag=name+(style===2?'-full':'-fixed')
    const {complete,settled,rootFontSize}=await page.evaluate(enlargeText,style)
    console.log(tag,'enlarge',complete,settled,rootFontSize.actual)
    await check(tag)
    await page.evaluate(restoreText)
  }
 }
 await page.locator('input[value="完成"]').tap()
 await check('audit-dirty')
 await page.locator('#prev').tap()
 await check('audit-dialog')
 await axe('dialog')
 await page.locator('[value="cancel"]').click()
 await page.locator('#save').click()
 await page.locator('#filter').selectOption('待檢')
 await page.locator('input[value="完成"]').tap()
 await page.locator('#save').tap()
 await check('audit-outside')
 await axe('outside')
 await page.locator('#next').tap()
 await page.locator('input[value="完成"]').tap()
 await page.locator('#save').tap()
 await check('audit-empty')
 await axe('empty')
 await writeFile('output/audit.json',JSON.stringify(all,null,2))
})
