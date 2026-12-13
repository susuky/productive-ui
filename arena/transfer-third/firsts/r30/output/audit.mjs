import {run} from './env.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
const dir='output/'+process.argv[2]
await mkdir(dir,{recursive:true})
async function save(name,obj){await writeFile(dir+'/'+name+'.json',JSON.stringify(obj))}
async function audit(p,name) {
  const findings=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
  const axe=await new AxeBuilder({page:p}).analyze()
  console.log(name,JSON.stringify(findings).slice(0,650),axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].html.slice(0,130)]),axe.incomplete.map(v=>v.id))
  await save(name+'-audit',findings)
  await save(name+'-axe',axe)
}
await run(async open=>{
for (const [w,h] of [[1220,740],[320,510]]) {
  const p=await open(w,h,w===320)
  await p.locator('#workfile').setInputFiles('output/first/desktop.work.json')
  await p.waitForTimeout(180)
  await p.screenshot({path:dir+'/active'+w+'.png'})
  await audit(p,'active'+w)
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const {root}=await cdp.send('DOM.getDocument')
  for (const sel of ['#context','#field','#value','#note','h1']) {
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:sel})
    console.log(sel,(await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts.map(f=>f.familyName))
  }
  for (const include of [true,false]){
    const enlarged=await p.evaluate(enlargeText,include?2:{factor:2,includeRoot:false})
    await save('text'+w+'-'+include,enlarged)
    console.log('text',w,include,await p.evaluate(()=>[document.documentElement.scrollWidth,document.body.scrollHeight,getComputedStyle(document.querySelector('#note')).fontSize]))
    await p.screenshot({path:dir+'/text'+w+'-'+include+'.png'})
    await p.evaluate(restoreText)
  }
  if(w===320){
    await p.locator('#listSwitch').tap()
    await audit(p,'list')
  }
}
})
