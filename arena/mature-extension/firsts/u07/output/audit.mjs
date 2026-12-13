import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,observeEnlargedText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {measureWorkspace} from '../guide/scripts/measure-workspace.mjs'
import browserTools from './browser.cjs'
const {run,photo,read,save}=browserTools
const label=process.argv[2]||'audit-first'
const results=[]
const sizes=[[320,480,true],[1366,768,false],[390,540,true],[630,420,true],[631,580,false],[760,560,false],[761,560,false],[960,560,false],[961,560,false]]
await run(async ({page})=>{
 for(const [w,h,mobile] of sizes) {
  const p=await page(w,h,mobile)
  const act=sel=>p.locator(sel)[mobile?'tap':'click']()
  const inspect=async (state,enlargement=false)=>{
    await p.waitForTimeout(160)
    const tag=label+'-'+w+'-'+state
    const root=state==='editor'?'body':state==='confirm'?'#import-dialog':'#versions'
    const selectors=state==='editor'?['#in','#versions-button','#readbutton']:state==='confirm'?['#cancel-import','#accept-import']:state.includes('compare')?['#restore','#diff']:['#version-name','#save-version button','#export-json','#import-json']
    const sizes=await p.evaluate(selectors=>({body:document.body.scrollWidth,viewport:innerWidth,fields:selectors.map(sel=>{const n=document.querySelector(sel);const box=n.getBoundingClientRect();return [sel, getComputedStyle(n).fontSize,box.x,box.y,box.width,box.height,n.scrollWidth,n.scrollHeight]})}),selectors)
    const geometry={}
    for(const workspace of selectors)geometry[workspace]=(await p.evaluate(measureWorkspace,{workspace})).workspace
    let violations=[],warn=[]
    if([320,1366].includes(w) && !enlargement){
      const simple=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24})
      const axe=await new AxeBuilder({page:p}).include(root).analyze()
      save(tag+'.json',{simple,axe})
      violations=axe.violations.map(f=>[f.id,f.nodes.length])
      warn=(simple.findings||[]).map(f=>f.code||f.type)
      console.log(tag,JSON.stringify({violations,warn,manual:axe.incomplete.map(f=>f.id)}))
    }
    results.push({tag,sizes,geometry,violations,warn})
    if([320,1366,390,761].includes(w))await photo(p,tag)
  }
  const initial=read('input/announcement.md')
  await p.locator('#fileInput').setInputFiles('input/announcement.md')
  await p.waitForFunction(()=>document.title==='North Quay release')
  await inspect('editor')
  await act('#versions-button')
  if([320,1366].includes(w)) await inspect('empty')
  await p.locator('#version-name').fill('Approved → 好了')
  await act('#save-version button')
  await p.evaluate(text=>editor.setValue(text),initial.replace('Friday','Saturday').replace('list.  ','list.').replace('west door','east door')+'\n')
  await act('#versions-button')
  await inspect('list')
  if([320,1366].includes(w)){
    const content=JSON.stringify({draft:'Another release',versions:[]})
    await p.locator('#json-file').setInputFiles({name:'release.json',mimeType:'application/json',buffer:Buffer.from(content)})
    await p.locator('#import-dialog').waitFor()
    await inspect('confirm')
    await act('#cancel-import')
  }
  if([320,1366].includes(w))for(const [mode,options] of [['root',2],['fixed',{factor:2,includeRoot:false}],['direct',{factor:2,directText:true}]]){
    await p.locator('#version-name').fill('Final 3')
    const before=await p.evaluate(enlargeText,options)
    await inspect('list-'+mode,true)
    await act('.version')
    const reflow=await p.evaluate(observeEnlargedText,mode)
    await inspect('compare-'+mode,true)
    save(label+'-'+w+'-'+mode+'-text.json',{before,reflow})
    await p.evaluate(restoreText)
    if(mobile)await act('#to-list')
  }
  await act('.version')
  await inspect('compare')
  await act('#restore')
  await p.context().close()
  save(label+'.json',results)
 }
})
