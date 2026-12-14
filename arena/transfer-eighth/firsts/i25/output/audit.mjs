import {open,root,close,issues} from './lab.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs'
const tag=process.argv[2]
const result={}
try{
 await Promise.all([[1440,900],[390,640],[320,480]].map(async([w,h])=>{
 const p=await open(w,h)
 const click=s=>w===1440?p.click(s):p.tap(s)
 await p.goto(root);await p.waitForSelector('#editNext');await p.evaluate(()=>document.fonts.ready)
 async function run(state){
 const detail=result[w+state]={}
 const axe=await new AxeBuilder({page:p}).analyze()
 detail.axe={violations:axe.violations,incomplete:axe.incomplete.map(a=>a.id),passes:axe.passes.length}
 console.log(w,state,'axe',axe.violations.map(v=>[v.id,v.nodes[0].target,v.nodes.length]))
 for(const [mode,opts] of [['normal',null],['double',2],['fixedRoot',{factor:2,includeRoot:false}]]){
 const enlarged=opts?await p.evaluate(enlargeText,opts):null
 const check=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
 const layout=await p.evaluate(()=>({viewport:[innerWidth,innerHeight,devicePixelRatio,visualViewport.scale],sizes:['h1','.trigger','#go','.row','#trigger','#note','.primary'].map(s=>[s,getComputedStyle(document.querySelector(s)).fontSize]),over:[...document.querySelectorAll('header,main,section,button,div,span,dialog,textarea')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.id||el.className,el.scrollWidth-el.clientWidth]).slice(0,10)}))
 detail[mode]={check,layout,settled:enlarged?.settled}
 console.log(w,state,mode,check.findings.length,JSON.stringify(check.findings[0]||''),JSON.stringify(layout.over))
 if(opts&&w===320&&mode==='double'&&tag==='initial')await p.screenshot({path:'output/initial-200-'+state+'.png'})
 if(opts)await p.evaluate(restoreText)
 }
 }
 await run('call')
 if(w<600){await click('#switchView');await run('sheet')}
 await click('.pencil');await run('editor')
 await p.keyboard.press('Escape')
 await click('#fileButton');await run('files')
 }))
}finally{await close();fs.writeFileSync('output/audit-'+tag+'.json',JSON.stringify({result,issues},null,2));console.log(issues)}
